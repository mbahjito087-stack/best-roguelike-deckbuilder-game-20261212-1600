// Boot and input for LANTERN BELOW.
// Owns the single run object, translates clicks/keys into state changes via
// combat.js and events.js, and re-renders after each one. Also hosts the
// ?shot= setups used to photograph real game states for the entry dossier,
// and ?seed= for replayable towers.

import { newRun, nodeById, reachableIds, pushLog } from './state.js';
import { startCombat, playCard, endTurn, combatReward } from './combat.js';
import { draftChoices, shopStock, rollEvent, unownedRelic } from './events.js';
import { needsTarget, RELIC_BY_ID } from './cards.js';
import { render } from './render.js';
import { sfx, toggleMute, isMuted } from './audio.js';

const params = new URLSearchParams(location.search);
const ui = { muted: false, deckOpen: false };
let run = newRun(params.get('seed') || 'first-light');
let floaterTimer = null;

function draw() {
  render(run, ui);
  // Damage numbers are one-shot CSS animations; clear them once played so a
  // later re-render does not replay old hits.
  if (run.combat && run.combat.floaters.length) {
    clearTimeout(floaterTimer);
    floaterTimer = setTimeout(() => {
      if (run.combat) { run.combat.floaters = []; draw(); }
    }, 1250);
  }
}

function fitStage() {
  // Photo mode (?shot=) fills the viewport width exactly so dossier
  // screenshots are full-bleed renders of the stage.
  const scale = params.has('shot')
    ? innerWidth / 1280
    : Math.min(innerWidth / 1280, innerHeight / 720);
  document.getElementById('stage').style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);

// ------------------------------------------------------------ room flow
function enterNode(id) {
  if (!reachableIds(run).includes(id)) return;
  const node = nodeById(run.map, id);
  run.atNode = id;
  node.visited = true;
  run.restPicking = false;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node);
    run.screen = 'combat';
    sfx.turn();
  } else if (node.type === 'shop') {
    run.shop = shopStock(run);
    run.screen = 'shop';
    sfx.coin();
  } else if (node.type === 'rest') {
    run.screen = 'rest';
  } else if (node.type === 'event') {
    run.event = rollEvent(run);
    run.screen = 'event';
  }
  draw();
}

function finishRoom() {
  const node = nodeById(run.map, run.atNode);
  if (node && !node.cleared) {
    node.cleared = true;
    run.stats.roomsCleared++;
  }
  run.screen = 'map';
  draw();
}

function onCombatEnd(result) {
  const node = nodeById(run.map, run.atNode);
  if (result === 'defeat' || run.hp <= 0) {
    run.hp = Math.max(0, run.hp);
    run.screen = 'lose';
    sfx.lose();
    draw();
    return;
  }
  if (result !== 'victory') { draw(); return; }
  sfx.win();
  const gold = combatReward(run);
  run.gold += gold;
  run.stats.goldEarned += gold;
  let healed = 0;
  if (run.relics.includes('tide-pearl')) {
    healed = Math.min(run.maxHp - run.hp, 3);
    run.hp += healed;
  }
  let relic = null;
  if (node.type === 'elite' || node.type === 'boss') {
    relic = unownedRelic(run);
    if (relic) {
      run.relics.push(relic);
      pushLog(run, `Relic claimed: ${RELIC_BY_ID[relic].name}.`);
    }
  }
  run.reward = { gold, healed, relic, boss: node.type === 'boss', cards: draftChoices(run, 3) };
  node.cleared = true;
  run.stats.roomsCleared++;
  run.screen = 'reward';
  draw();
}

// ------------------------------------------------------------- actions
const actions = {
  start() { run.screen = 'map'; sfx.play(); draw(); },
  mute() { ui.muted = toggleMute(); draw(); },
  'view-deck'() { ui.deckOpen = true; draw(); },
  'close-deck'() { ui.deckOpen = false; draw(); },
  'enter-node'(el) { enterNode(Number(el.dataset.index)); },

  card(el) {
    const index = Number(el.dataset.index);
    const inst = run.combat.hand[index];
    if (!inst) return;
    if (needsTarget(inst)) {
      run.combat.selected = run.combat.selected === index ? -1 : index;
      sfx.draw();
      draw();
    } else {
      sfx.play();
      onCombatEnd(playCard(run, index));
    }
  },
  target(el) {
    const c = run.combat;
    if (!c || c.selected < 0) return;
    sfx.hit();
    onCombatEnd(playCard(run, c.selected, el.dataset.index));
  },
  'end-turn'() {
    sfx.turn();
    onCombatEnd(endTurn(run));
  },

  'take-card'(el) {
    const inst = run.reward.cards[Number(el.dataset.index)];
    run.deck.push(inst);
    pushLog(run, `Drafted a card. Deck is now ${run.deck.length}.`);
    sfx.coin();
    if (run.reward.boss) { run.screen = 'win'; draw(); } else finishRoom();
  },
  'skip-reward'() {
    if (run.reward.boss) { run.screen = 'win'; draw(); } else finishRoom();
  },

  'buy-card'(el) {
    const slot = run.shop.cards[Number(el.dataset.index)];
    if (slot.sold || run.gold < slot.price) return;
    run.gold -= slot.price;
    slot.sold = true;
    run.deck.push(slot.inst);
    sfx.coin();
    draw();
  },
  'buy-relic'() {
    const slot = run.shop.relic;
    if (!slot || slot.sold || run.gold < slot.price) return;
    run.gold -= slot.price;
    slot.sold = true;
    run.relics.push(slot.id);
    pushLog(run, `Bought ${RELIC_BY_ID[slot.id].name}.`);
    sfx.coin();
    draw();
  },
  'remove-card'() {
    if (run.shop.removed || run.gold < 50) return;
    run.shop.pickingRemoval = !run.shop.pickingRemoval;
    draw();
  },
  'confirm-remove'(el) {
    run.deck.splice(Number(el.dataset.index), 1);
    run.gold -= 50;
    run.shop.removed = true;
    run.shop.pickingRemoval = false;
    sfx.coin();
    draw();
  },
  'leave-shop'() { finishRoom(); },

  'rest-heal'() {
    const heal = Math.floor(run.maxHp * 0.3);
    run.hp = Math.min(run.maxHp, run.hp + heal);
    pushLog(run, `Rested. Healed ${heal} HP.`);
    sfx.heal();
    finishRoom();
  },
  'rest-upgrade'() { run.restPicking = true; draw(); },
  'confirm-upgrade'(el) {
    run.deck[Number(el.dataset.index)].up = true;
    pushLog(run, 'A card shines brighter now.');
    sfx.heal();
    finishRoom();
  },

  'event-choice'(el) {
    const choice = run.event.choices[Number(el.dataset.index)];
    const line = choice.apply(run);
    pushLog(run, line);
    if (run.hp <= 0) { run.hp = 0; run.screen = 'lose'; sfx.lose(); draw(); return; }
    sfx.play();
    finishRoom();
  },

  'restart-same'() { run = newRun(run.seed); run.screen = 'map'; draw(); },
  'restart-new'() {
    run = newRun(`tower-${Math.floor(Math.random() * 1e9).toString(36)}`);
    run.screen = 'map';
    draw();
  },
};

document.getElementById('app').addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el || !actions[el.dataset.action]) return;
  actions[el.dataset.action](el, ev);
});

addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  if (key === 'm') { actions.mute(); return; }
  if (ui.deckOpen && (key === 'escape' || key === 'd')) { actions['close-deck'](); return; }
  if (key === 'd' && run.screen !== 'title') { actions['view-deck'](); return; }
  if (run.screen === 'title' && (key === 'enter' || key === ' ')) { actions.start(); return; }
  if (run.screen !== 'combat') return;
  if (key === 'escape') { run.combat.selected = -1; draw(); return; }
  if (key === 'e' || key === 'enter') { actions['end-turn'](); return; }
  const n = Number(key);
  if (n >= 1 && n <= 9 && run.combat.hand[n - 1]) {
    actions.card({ dataset: { index: String(n - 1) } });
  }
});

// ------------------------------------------------------- screenshot rig
// ?shot=cover|map|reward|boss builds a rich, deterministic mid-run state
// through the same state objects normal play produces, then renders once.
function dressRunForShot() {
  run.hp = 54;
  run.gold = 137;
  run.deck.push(
    { id: 'fresnel-bloom', up: true }, { id: 'keeper-stance', up: false },
    { id: 'riptide', up: false }, { id: 'fog-bank', up: false },
    { id: 'brine-spit', up: true }, { id: 'second-wind', up: false },
  );
  run.relics.push('brass-compass', 'amber-lens', 'tide-pearl');
  run.stats = { kills: 9, cardsPlayed: 41, goldEarned: 212, turns: 17, roomsCleared: 5, damageDealt: 318 };
  // Walk a plausible path up the tower so the map shows progress.
  let node = run.map[0][1];
  for (let f = 0; f < 4; f++) {
    node.visited = true;
    node.cleared = true;
    run.atNode = node.id;
    node = nodeById(run.map, node.next[0]);
  }
  return node; // a floor-5 room, reachable and lit
}

function shotCombat(node, handIds, tweak) {
  run.atNode = node.id;
  node.visited = true;
  startCombat(run, node);
  const c = run.combat;
  c.hand = handIds.map((id) => ({ id, up: id.endsWith('+') })).map((x) =>
    x.up ? { id: x.id.slice(0, -1), up: true } : x);
  c.turn = 3;
  tweak(c);
  run.screen = 'combat';
}

function setupShot(name) {
  const next = dressRunForShot();
  run.log = [];
  if (name === 'map') {
    run.screen = 'map';
    pushLog(run, 'Drafted Fresnel Bloom+. Deck is now 16.');
    pushLog(run, 'The stair behind you is dark. Two doors glow.');
  } else if (name === 'reward') {
    run.reward = {
      gold: 58, healed: 3, relic: 'sunken-bell', boss: false,
      cards: [
        { id: 'dawn-verdict', up: false },
        { id: 'storm-lantern', up: false },
        { id: 'glass-harpoon', up: false },
      ],
    };
    if (!run.relics.includes('sunken-bell')) run.relics.push('sunken-bell');
    run.screen = 'reward';
  } else if (name === 'boss') {
    const boss = run.map[8][0];
    // Mark the whole climb behind the keeper.
    for (const row of run.map) for (const n of row) {
      if (n.floor < 8 && n.col === 0) { n.visited = true; n.cleared = true; }
    }
    run.hp = 47;
    shotCombat(boss,
      ['dawn-verdict', 'fresnel-bloom+', 'iron-tide', 'keeper-stance', 'riptide'],
      (c) => {
        c.energy = 3; c.block = 9; c.str = 2; c.storm = 3;
        const w = c.enemies[0];
        w.hp = 86; w.vuln = 2; w.poison = 4; w.str = 3;
        w.intent = { kind: 'attack', dmg: 6, hits: 3, label: 'Trident Rain' };
        c.floaters = [{ id: 9001, target: w.key, text: '-18', kind: 'hit' }];
        c.drawPile = c.drawPile.slice(0, 7);
        c.discard = [{ id: 'lens-strike', up: false }, { id: 'tide-guard', up: false },
          { id: 'signal-flare', up: false }, { id: 'gull-dive', up: false }];
      });
    pushLog(run, 'The Abyss Warden rises around the lamp.');
    pushLog(run, 'Played Fresnel Bloom+.');
  } else { // cover: a busy mid-tower fight
    const battle = run.map.flat().find((n) => n.floor === 4 && n.type !== 'boss') ?? next;
    shotCombat(battle,
      ['lens-strike+', 'fresnel-bloom+', 'tide-guard', 'brine-spit+', 'second-wind'],
      (c) => {
        // Field three distinct creatures whatever the seeded encounter was.
        const field = [
          ['gull-tyrant', 31, { kind: 'attack', dmg: 6, hits: 2, label: 'Twin Dive' }],
          ['tide-wraith', 24, { kind: 'debuff', weak: 1, vuln: 1, label: 'Expose' }],
          ['lamp-moth', 13, { kind: 'buff', str: 2, label: 'Feed on Light' }],
        ];
        c.enemies = field.map(([id, hp, intent], i) => {
          const def = { 'gull-tyrant': ['Gull Tyrant', 'gull', '#f2f5f7', 38],
            'tide-wraith': ['Tide Wraith', 'wraith', '#9db8ff', 32],
            'lamp-moth': ['Lamp Moth', 'moth', '#ffd98a', 21] }[id];
          return { key: `${id}-${i}`, id, name: def[0], art: def[1], tint: def[2],
            hp, maxHp: def[3], block: i === 0 ? 6 : 0, str: i === 0 ? 2 : 0,
            vuln: i === 1 ? 2 : 0, weak: 0, poison: i === 2 ? 3 : 0,
            boss: false, intent };
        });
        c.energy = 2; c.block = 7; c.str = 1; c.selected = 1;
        c.floaters = [{ id: 9002, target: 'tide-wraith-1', text: '-12', kind: 'hit' }];
        c.drawPile = c.drawPile.slice(0, 8);
        c.discard = [{ id: 'lens-strike', up: false }, { id: 'tide-guard', up: false },
          { id: 'signal-flare', up: false }];
        c.exhaustPile = [{ id: 'oil-slick', up: false }];
      });
    pushLog(run, 'Gull Tyrant & Tide Wraith block the stair.');
    pushLog(run, 'Played Signal Flare. Tide Wraith is Vulnerable.');
  }
  draw();
}

fitStage();
const shot = params.get('shot');
if (shot) setupShot(shot);
else draw();
