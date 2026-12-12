// Between-fight rooms for LANTERN BELOW: card drafts, the pedlar's stock,
// and the strange bargains behind '?' doors. main.js applies the outcomes;
// this module only decides what is on offer, using the run's seeded rng.

import { CARDS, RELICS, RARITY_WEIGHT } from './cards.js';

const draftPool = CARDS
  .filter((c) => c.rarity !== 'starter')
  .map((c) => ({ ...c, weight: RARITY_WEIGHT[c.rarity] }));

export function draftChoices(run, n = 3) {
  return run.rng.sampleWeighted(draftPool, n)
    .map((def) => ({ id: def.id, up: false }));
}

export function unownedRelic(run) {
  const left = RELICS.filter((r) => !run.relics.includes(r.id));
  return left.length ? run.rng.pick(left).id : null;
}

const PRICE = { common: [38, 55], uncommon: [62, 85], rare: [120, 155] };

export function shopStock(run) {
  const cards = draftChoices(run, 3).map((inst) => {
    const rarity = CARDS.find((c) => c.id === inst.id).rarity;
    return { inst, price: run.rng.int(PRICE[rarity][0], PRICE[rarity][1]), sold: false };
  });
  const relicId = unownedRelic(run);
  return {
    cards,
    relic: relicId ? { id: relicId, price: run.rng.int(130, 170), sold: false } : null,
    removed: false,
    pickingRemoval: false,
  };
}

// Each event: flavour text plus choices whose `apply(run)` mutates the run
// and returns a log line. Choices stay honest about their cost up front.
export const EVENTS = [
  {
    title: 'The Bell That Rings Underwater',
    body: 'A ship\'s bell hangs in a flooded alcove, tolling softly with no hand on the rope. ' +
      'Each note feels like it is counting something. Possibly you.',
    choices: [
      { label: 'Ring it back', detail: 'Lose 6 HP. Gain a random relic.',
        apply(run) {
          run.hp -= 6;
          const id = unownedRelic(run);
          if (id) run.relics.push(id);
          return id ? 'The bell answers. Something heavy settles in your pack.' : 'The bell answers. Nothing comes.';
        } },
      { label: 'Muffle it with your coat', detail: 'Heal 10 HP.',
        apply(run) {
          run.hp = Math.min(run.maxHp, run.hp + 10);
          return 'Silence, warm and total. You rest a while.';
        } },
      { label: 'Walk on', detail: 'Nothing happens.',
        apply() { return 'The tolling fades behind you.'; } },
    ],
  },
  {
    title: 'A Gull With a Ledger',
    body: 'An enormous gull guards a waterproof ledger of every ship the false light ever took. ' +
      'It taps one page with its beak, then looks at your purse.',
    choices: [
      { label: 'Buy the page', detail: 'Pay 45 gold. Add a rare card to your deck.',
        apply(run) {
          if (run.gold < 45) return 'The gull shakes its head at your empty purse.';
          run.gold -= 45;
          const rares = draftPool.filter((c) => c.rarity === 'rare');
          const def = run.rng.pick(rares);
          run.deck.push({ id: def.id, up: false });
          return `You learn ${def.name} from the margins.`;
        } },
      { label: 'Trade a story', detail: 'Remove a random card from your deck. Gain 35 gold.',
        apply(run) {
          if (run.deck.length > 5) run.deck.splice(run.rng.int(0, run.deck.length - 1), 1);
          run.gold += 35;
          run.stats.goldEarned += 35;
          return 'The gull laughs for a full minute, then pays up.';
        } },
      { label: 'Bow and leave', detail: 'Nothing happens.',
        apply() { return 'The gull bows back, precisely.'; } },
    ],
  },
  {
    title: 'The Keeper Before You',
    body: 'A dry nook, a made bed, and a journal in handwriting almost like yours. ' +
      'The last entry is dated tomorrow. The ink is still wet.',
    choices: [
      { label: 'Read the last entry', detail: 'Upgrade a random card. Lose 4 HP.',
        apply(run) {
          run.hp -= 4;
          const plain = run.deck.filter((c) => !c.up);
          if (plain.length) run.rng.pick(plain).up = true;
          return 'It describes this exact moment. You learn from it anyway.';
        } },
      { label: 'Sleep in the bed', detail: 'Heal 16 HP.',
        apply(run) {
          run.hp = Math.min(run.maxHp, run.hp + 16);
          return 'You dream of a shore you have never seen.';
        } },
      { label: 'Take the spare oil', detail: 'Gain 55 gold.',
        apply(run) {
          run.gold += 55;
          run.stats.goldEarned += 55;
          return 'Lamp oil sells well, even down here.';
        } },
    ],
  },
  {
    title: 'A Door of Pressed Kelp',
    body: 'The kelp door breathes slowly. Behind it, something glitters in a rhythm ' +
      'that might be a heartbeat, or might be a trap learning to imitate one.',
    choices: [
      { label: 'Force it open', detail: 'Lose 9 HP. Gain 90 gold.',
        apply(run) {
          run.hp -= 9;
          run.gold += 90;
          run.stats.goldEarned += 90;
          return 'Teeth, then treasure. Fair trade, barely.';
        } },
      { label: 'Knock politely', detail: 'Add a random uncommon card to your deck.',
        apply(run) {
          const pool = draftPool.filter((c) => c.rarity === 'uncommon');
          const def = run.rng.pick(pool);
          run.deck.push({ id: def.id, up: false });
          return `The door exhales ${def.name} into your hands.`;
        } },
      { label: 'Leave it breathing', detail: 'Heal 6 HP.',
        apply(run) {
          run.hp = Math.min(run.maxHp, run.hp + 6);
          return 'Its rhythm slows yours. You feel steadier.';
        } },
    ],
  },
];

export function rollEvent(run) {
  return run.rng.pick(EVENTS);
}
