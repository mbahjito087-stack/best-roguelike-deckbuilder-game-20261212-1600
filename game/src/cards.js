// Card, relic and creature catalogue for LANTERN BELOW.
// Cards are pure data: combat.js interprets the `fx` op list, so a new card
// is one row here. `up` holds the upgraded overrides shown after a rest-site
// polish. Rarity drives reward/shop weighting (common 10, uncommon 5, rare 2).

export const RARITY_WEIGHT = { starter: 0, common: 10, uncommon: 5, rare: 2 };

// fx ops: dmg (per hit), hits, aoe, block, draw, energy, vuln, weak, poison,
// str (strength), heal, selfDmg, exhaust (this card), retainEnergy.
export const CARDS = [
  // ---- starter kit -------------------------------------------------------
  { id: 'lens-strike', name: 'Lens Strike', type: 'attack', rarity: 'starter', cost: 1,
    fx: { dmg: 6 }, up: { dmg: 9 },
    text: 'Deal {dmg} damage.', flavour: 'A focused beam, swung like a sabre.' },
  { id: 'tide-guard', name: 'Tide Guard', type: 'skill', rarity: 'starter', cost: 1,
    fx: { block: 5 }, up: { block: 8 },
    text: 'Gain {block} Block.', flavour: 'The sea holds its breath for you.' },
  { id: 'signal-flare', name: 'Signal Flare', type: 'attack', rarity: 'starter', cost: 1,
    fx: { dmg: 4, vuln: 1 }, up: { dmg: 6, vuln: 2 },
    text: 'Deal {dmg} damage. Apply {vuln} Vulnerable.', flavour: 'Now everything can see it bleed.' },

  // ---- common ------------------------------------------------------------
  { id: 'gull-dive', name: 'Gull Dive', type: 'attack', rarity: 'common', cost: 1,
    fx: { dmg: 4, hits: 2 }, up: { dmg: 5 },
    text: 'Deal {dmg} damage twice.', flavour: 'Two beaks, one argument.' },
  { id: 'barnacle-shell', name: 'Barnacle Shell', type: 'skill', rarity: 'common', cost: 1,
    fx: { block: 7 }, up: { block: 10 },
    text: 'Gain {block} Block.', flavour: 'Rough, patient, nearly free.' },
  { id: 'undertow', name: 'Undertow', type: 'attack', rarity: 'common', cost: 1,
    fx: { dmg: 5, weak: 1 }, up: { dmg: 7, weak: 2 },
    text: 'Deal {dmg} damage. Apply {weak} Weak.', flavour: 'The floor leaves first.' },
  { id: 'oil-slick', name: 'Oil Slick', type: 'skill', rarity: 'common', cost: 0,
    fx: { vuln: 2, exhaust: true }, up: { vuln: 3 },
    text: 'Apply {vuln} Vulnerable. Exhaust.', flavour: 'Lamp oil, generously spilled.' },
  { id: 'wick-trim', name: 'Wick Trim', type: 'skill', rarity: 'common', cost: 0,
    fx: { draw: 1 }, up: { draw: 2 },
    text: 'Draw {draw} card(s).', flavour: 'A cleaner flame thinks faster.' },
  { id: 'harpoon-line', name: 'Harpoon Line', type: 'attack', rarity: 'common', cost: 2,
    fx: { dmg: 13 }, up: { dmg: 17 },
    text: 'Deal {dmg} damage.', flavour: 'Throw the whole dock at it.' },
  { id: 'salt-rime', name: 'Salt Rime', type: 'skill', rarity: 'common', cost: 1,
    fx: { block: 4, draw: 1 }, up: { block: 6, draw: 2 },
    text: 'Gain {block} Block. Draw {draw} card(s).', flavour: 'Crust on the rail, clarity in the head.' },
  { id: 'brine-spit', name: 'Brine Spit', type: 'attack', rarity: 'common', cost: 1,
    fx: { dmg: 3, poison: 3 }, up: { dmg: 4, poison: 5 },
    text: 'Deal {dmg} damage. Apply {poison} Poison.', flavour: 'It keeps working after you stop.' },
  { id: 'rope-swing', name: 'Rope Swing', type: 'attack', rarity: 'common', cost: 1,
    fx: { dmg: 7, draw: 1 }, up: { dmg: 10 },
    text: 'Deal {dmg} damage. Draw {draw} card(s).', flavour: 'Momentum is a kind of memory.' },

  // ---- uncommon ----------------------------------------------------------
  { id: 'fresnel-bloom', name: 'Fresnel Bloom', type: 'attack', rarity: 'uncommon', cost: 2,
    fx: { dmg: 8, aoe: true }, up: { dmg: 11 },
    text: 'Deal {dmg} damage to ALL enemies.', flavour: 'Every ring of glass fires at once.' },
  { id: 'keeper-stance', name: "Keeper's Stance", type: 'power', rarity: 'uncommon', cost: 1,
    fx: { str: 2 }, up: { str: 3 },
    text: 'Gain {str} Strength.', flavour: 'Feet planted. Lamp high.' },
  { id: 'second-wind', name: 'Second Wind', type: 'skill', rarity: 'uncommon', cost: 1,
    fx: { energy: 1, draw: 2, exhaust: true }, up: { draw: 3 },
    text: 'Gain {energy} Energy. Draw {draw} cards. Exhaust.', flavour: 'The tower exhales with you.' },
  { id: 'glass-harpoon', name: 'Glass Harpoon', type: 'attack', rarity: 'uncommon', cost: 2,
    fx: { dmg: 10, vuln: 2 }, up: { dmg: 13, vuln: 3 },
    text: 'Deal {dmg} damage. Apply {vuln} Vulnerable.', flavour: 'It shatters in exactly the right place.' },
  { id: 'fog-bank', name: 'Fog Bank', type: 'skill', rarity: 'uncommon', cost: 2,
    fx: { block: 12, weak: 1, aoeWeak: true }, up: { block: 16 },
    text: 'Gain {block} Block. Apply {weak} Weak to ALL enemies.', flavour: 'Nobody can aim at a rumour.' },
  { id: 'tide-pool', name: 'Tide Pool', type: 'skill', rarity: 'uncommon', cost: 1,
    fx: { heal: 4, exhaust: true }, up: { heal: 7 },
    text: 'Heal {heal} HP. Exhaust.', flavour: 'Warm water, small mercies.' },
  { id: 'storm-lantern', name: 'Storm Lantern', type: 'power', rarity: 'uncommon', cost: 2,
    fx: { storm: 3 }, up: { storm: 5 },
    text: 'At the start of your turn, deal {storm} damage to ALL enemies.',
    flavour: 'It crackles whether you ask or not.' },
  { id: 'anchor-drop', name: 'Anchor Drop', type: 'attack', rarity: 'uncommon', cost: 3,
    fx: { dmg: 22 }, up: { dmg: 28 },
    text: 'Deal {dmg} damage.', flavour: 'Gravity, delivered by chain.' },
  { id: 'mirror-polish', name: 'Mirror Polish', type: 'skill', rarity: 'uncommon', cost: 1,
    fx: { block: 6, str: 1 }, up: { block: 9, str: 2 },
    text: 'Gain {block} Block and {str} Strength.', flavour: 'See yourself winning. Then do it.' },
  { id: 'riptide', name: 'Riptide', type: 'attack', rarity: 'uncommon', cost: 1,
    fx: { dmg: 3, hits: 3 }, up: { dmg: 4 },
    text: 'Deal {dmg} damage 3 times.', flavour: 'Out, back, out again — harder.' },

  // ---- rare --------------------------------------------------------------
  { id: 'dawn-verdict', name: 'Dawn Verdict', type: 'attack', rarity: 'rare', cost: 3,
    fx: { dmg: 16, aoe: true, vuln: 2, aoeVuln: true }, up: { dmg: 20 },
    text: 'Deal {dmg} damage to ALL enemies. Apply {vuln} Vulnerable to ALL.',
    flavour: 'The horizon files its ruling.' },
  { id: 'everburning', name: 'Everburning Wick', type: 'power', rarity: 'rare', cost: 2,
    fx: { energyPerTurn: 1 }, up: { cost: 1 },
    text: 'Gain {energyPerTurn} Energy at the start of each turn.',
    flavour: 'It has not gone out in ninety years.' },
  { id: 'leviathan-song', name: 'Leviathan Song', type: 'skill', rarity: 'rare', cost: 2,
    fx: { poison: 8, aoePoison: true, exhaust: true }, up: { poison: 12 },
    text: 'Apply {poison} Poison to ALL enemies. Exhaust.',
    flavour: 'Something vast hums along below.' },
  { id: 'iron-tide', name: 'Iron Tide', type: 'skill', rarity: 'rare', cost: 2,
    fx: { block: 18, draw: 1 }, up: { block: 24, draw: 2 },
    text: 'Gain {block} Block. Draw {draw} card(s).', flavour: 'The sea, wearing armour.' },
  { id: 'final-light', name: 'The Final Light', type: 'attack', rarity: 'rare', cost: 2,
    fx: { dmg: 9, hits: 2, selfDmg: 3 }, up: { dmg: 12 },
    text: 'Deal {dmg} damage twice. Lose {selfDmg} HP.',
    flavour: 'Bright enough to cost you.' },
  { id: 'chart-unmade', name: 'Chart Unmade', type: 'skill', rarity: 'rare', cost: 0,
    fx: { draw: 3, exhaust: true }, up: { draw: 4 },
    text: 'Draw {draw} cards. Exhaust.', flavour: 'Tear the map. Sail better.' },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export function starterDeck() {
  const ids = [
    'lens-strike', 'lens-strike', 'lens-strike', 'lens-strike', 'lens-strike',
    'tide-guard', 'tide-guard', 'tide-guard', 'tide-guard',
    'signal-flare',
  ];
  return ids.map((id) => ({ id, up: false }));
}

// Effective numbers for a card instance ({id, up}).
export function cardFx(inst) {
  const def = CARD_BY_ID[inst.id];
  const fx = { ...def.fx };
  if (inst.up && def.up) Object.assign(fx, def.up);
  return fx;
}
export function cardCost(inst) {
  const def = CARD_BY_ID[inst.id];
  if (inst.up && def.up && def.up.cost !== undefined) return def.up.cost;
  return def.cost;
}
export function cardText(inst) {
  const def = CARD_BY_ID[inst.id];
  const fx = cardFx(inst);
  return def.text.replace(/\{(\w+)\}/g, (_, k) => String(fx[k] ?? ''));
}
export function needsTarget(inst) {
  const def = CARD_BY_ID[inst.id];
  const fx = cardFx(inst);
  return def.type === 'attack' && !fx.aoe;
}

// ---------------------------------------------------------------- relics
export const RELICS = [
  { id: 'brass-compass', name: 'Brass Compass', glyph: '✦',
    text: 'Start each combat with 4 Block.' },
  { id: 'gull-feather', name: 'Gull Feather', glyph: '🪶',
    text: 'Draw 1 extra card on the first turn of combat.' },
  { id: 'sailors-knot', name: "Sailor's Knot", glyph: '⚓',
    text: 'Gain 1 Strength at the start of combat.' },
  { id: 'amber-lens', name: 'Amber Lens', glyph: '◉',
    text: 'Your first Attack each combat applies 1 Vulnerable.' },
  { id: 'tide-pearl', name: 'Tide Pearl', glyph: '●',
    text: 'Heal 3 HP after each combat.' },
  { id: 'oil-flask', name: 'Oil Flask', glyph: '⬢',
    text: 'Gain 1 Energy on the first turn of combat.' },
  { id: 'widow-veil', name: "Widow's Veil", glyph: '☾',
    text: 'Enemies start combat with 1 Weak.' },
  { id: 'sunken-bell', name: 'Sunken Bell', glyph: '♩',
    text: 'Elites and the boss drop 40 extra gold.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

// -------------------------------------------------------------- creatures
// moves: weighted intent table. kind: attack | defend | buff | debuff.
export const CREATURES = {
  'brine-husk': { name: 'Brine Husk', hp: [24, 30], art: 'husk', tint: '#7fd4c1',
    moves: [
      { kind: 'attack', dmg: 7, w: 3, label: 'Salt Slam' },
      { kind: 'defend', block: 6, w: 1, label: 'Crust Over' },
      { kind: 'attack', dmg: 4, hits: 2, w: 2, label: 'Brine Flurry' },
    ] },
  'lamp-moth': { name: 'Lamp Moth', hp: [18, 24], art: 'moth', tint: '#ffd98a',
    moves: [
      { kind: 'attack', dmg: 5, w: 3, label: 'Wing Buffet' },
      { kind: 'debuff', weak: 1, w: 2, label: 'Dust Veil' },
      { kind: 'buff', str: 2, w: 1, label: 'Feed on Light' },
    ] },
  'tide-wraith': { name: 'Tide Wraith', hp: [28, 36], art: 'wraith', tint: '#9db8ff',
    moves: [
      { kind: 'attack', dmg: 9, w: 3, label: 'Cold Grasp' },
      { kind: 'debuff', vuln: 1, w: 2, label: 'Expose' },
      { kind: 'attack', dmg: 6, w: 2, label: 'Undertow Grasp' },
    ] },
  'gull-tyrant': { name: 'Gull Tyrant', hp: [34, 42], art: 'gull', tint: '#f2f5f7',
    moves: [
      { kind: 'attack', dmg: 6, hits: 2, w: 3, label: 'Twin Dive' },
      { kind: 'buff', str: 2, w: 1, label: 'Screech' },
      { kind: 'attack', dmg: 12, w: 2, label: 'Beak Verdict' },
    ] },
  'kelp-knight': { name: 'Kelp Knight', hp: [44, 54], art: 'knight', tint: '#8fe388',
    moves: [
      { kind: 'attack', dmg: 11, w: 3, label: 'Verdant Lance' },
      { kind: 'defend', block: 12, w: 2, label: 'Kelp Aegis' },
      { kind: 'attack', dmg: 8, w: 2, label: 'Thorn Sweep' },
    ] },
  'drowned-choir': { name: 'Drowned Choir', hp: [40, 48], art: 'choir', tint: '#c9a7ff',
    moves: [
      { kind: 'attack', dmg: 8, w: 2, label: 'Hymn of Pressure' },
      { kind: 'debuff', weak: 1, vuln: 1, w: 2, label: 'Dirge' },
      { kind: 'buff', str: 3, w: 1, label: 'Crescendo' },
    ] },
  'abyss-warden': { name: 'The Abyss Warden', hp: [104, 104], art: 'warden', tint: '#ff9d7a',
    boss: true,
    moves: [
      { kind: 'attack', dmg: 14, w: 3, label: 'Depth Charge' },
      { kind: 'attack', dmg: 6, hits: 3, w: 2, label: 'Trident Rain' },
      { kind: 'defend', block: 16, w: 1, label: 'Pressure Hull' },
      { kind: 'buff', str: 3, w: 1, label: 'The Deep Provides' },
      { kind: 'debuff', weak: 1, vuln: 1, w: 1, label: 'Lightless Gaze' },
    ] },
};

// Encounter tables by depth band. Each entry is a list of creature ids.
export const ENCOUNTERS = {
  early: [['brine-husk'], ['lamp-moth', 'lamp-moth'], ['brine-husk', 'lamp-moth']],
  mid: [['tide-wraith'], ['gull-tyrant'], ['brine-husk', 'tide-wraith'], ['lamp-moth', 'gull-tyrant']],
  late: [['kelp-knight'], ['drowned-choir'], ['tide-wraith', 'tide-wraith'], ['gull-tyrant', 'lamp-moth']],
  elite: [['kelp-knight', 'lamp-moth'], ['drowned-choir', 'brine-husk']],
  boss: [['abyss-warden']],
};
