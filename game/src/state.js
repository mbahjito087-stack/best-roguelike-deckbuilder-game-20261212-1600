// Run state and tower-map generation for LANTERN BELOW.
// The tower is nine floors: seven mixed floors of branching rooms, a quiet
// landing to rest on, then the Warden's lamp room at the very top. Every
// path a player can click is an edge generated here, so the map screen is a
// pure drawing of this structure.

import { Rng } from './rng.js';
import { starterDeck } from './cards.js';

export const FLOORS = 9; // 0..6 mixed, 7 rest landing, 8 boss

const ROOM_WEIGHTS = [
  ['battle', 46], ['elite', 13], ['event', 17], ['rest', 12], ['shop', 12],
];

function rollRoom(rng, floor) {
  if (floor === 0) return 'battle';
  let total = 0;
  for (const [, w] of ROOM_WEIGHTS) total += w;
  let roll = rng.next() * total;
  for (const [kind, w] of ROOM_WEIGHTS) {
    roll -= w;
    if (roll <= 0) {
      if (kind === 'elite' && floor < 2) return 'battle'; // no early elites
      return kind;
    }
  }
  return 'battle';
}

export function generateMap(rng) {
  const floors = [];
  let serial = 0;
  for (let f = 0; f < FLOORS; f++) {
    let count;
    if (f === FLOORS - 1) count = 1;        // boss
    else if (f === FLOORS - 2) count = 2;   // rest landing
    else count = rng.int(3, 4);
    const row = [];
    for (let c = 0; c < count; c++) {
      let type;
      if (f === FLOORS - 1) type = 'boss';
      else if (f === FLOORS - 2) type = 'rest';
      else type = rollRoom(rng, f);
      row.push({
        id: serial++, floor: f, col: c, cols: count, type,
        next: [], visited: false, cleared: false,
        jitter: rng.next() * 0.5 - 0.25, // cosmetic x wobble, in column units
      });
    }
    floors.push(row);
  }
  // Guarantee at least one shop and one event somewhere in the middle.
  const middle = floors.slice(2, 6).flat().filter((n) => n.type === 'battle');
  if (middle.length >= 2 && !floors.flat().some((n) => n.type === 'shop')) {
    rng.pick(middle).type = 'shop';
  }
  const middle2 = floors.slice(1, 6).flat().filter((n) => n.type === 'battle');
  if (middle2.length && !floors.flat().some((n) => n.type === 'event')) {
    rng.pick(middle2).type = 'event';
  }
  // Edges: each room leads to one or two rooms above, biased to nearby
  // columns; then a repair pass gives every upper room at least one way in.
  const xOf = (n) => (n.col + 0.5) / n.cols;
  for (let f = 0; f < FLOORS - 1; f++) {
    const above = floors[f + 1];
    for (const node of floors[f]) {
      const sorted = above.slice().sort((a, b) =>
        Math.abs(xOf(a) - xOf(node)) - Math.abs(xOf(b) - xOf(node)));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    for (const up of above) {
      if (!floors[f].some((n) => n.next.includes(up.id))) {
        const nearest = floors[f].slice().sort((a, b) =>
          Math.abs(xOf(a) - xOf(up)) - Math.abs(xOf(b) - xOf(up)))[0];
        nearest.next.push(up.id);
      }
    }
  }
  return floors;
}

export function nodeById(map, id) {
  for (const row of map) for (const n of row) if (n.id === id) return n;
  return null;
}

// Rooms the player may enter next: floor 0 at the start, else the edges out
// of the room they stand in.
export function reachableIds(run) {
  if (run.atNode === null) return run.map[0].map((n) => n.id);
  const here = nodeById(run.map, run.atNode);
  return here ? here.next.slice() : [];
}

export function newRun(seedText) {
  const rng = new Rng(seedText);
  return {
    seed: seedText,
    rng,
    map: generateMap(rng),
    atNode: null,
    hp: 80,
    maxHp: 80,
    gold: 60,
    deck: starterDeck(),
    relics: [],
    screen: 'title', // title | map | combat | reward | shop | rest | event | win | lose
    combat: null,
    reward: null,
    shop: null,
    event: null,
    log: [],
    stats: { kills: 0, cardsPlayed: 0, goldEarned: 0, turns: 0, roomsCleared: 0, damageDealt: 0 },
    over: false,
  };
}

export function runScore(run) {
  const s = run.stats;
  const depth = run.atNode === null ? 0 : nodeById(run.map, run.atNode).floor + 1;
  return depth * 120 + s.kills * 45 + s.roomsCleared * 30 +
    s.damageDealt + run.gold + (run.hp > 0 ? run.hp * 2 : 0);
}

export function pushLog(run, line) {
  run.log.push(line);
  if (run.log.length > 6) run.log.shift();
}
