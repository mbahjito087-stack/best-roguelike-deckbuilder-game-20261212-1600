// Turn-based combat engine for LANTERN BELOW.
// Pure state transitions: render.js draws whatever this module leaves in
// run.combat, and main.js forwards clicks/keys into playCard / endTurn.
// Every notable moment is appended to combat.floaters so the renderer can
// pop damage numbers over the right portrait.

import { CREATURES, ENCOUNTERS, cardCost, cardFx, CARD_BY_ID } from './cards.js';
import { pushLog } from './state.js';

let floaterSerial = 1;
function float(combat, target, text, kind) {
  combat.floaters.push({ id: floaterSerial++, target, text, kind });
}

function rollIntent(rng, creature) {
  let total = 0;
  for (const m of creature.moves) total += m.w;
  let roll = rng.next() * total;
  for (const m of creature.moves) {
    roll -= m.w;
    if (roll <= 0) return { ...m };
  }
  return { ...creature.moves[0] };
}

export function encounterFor(run, node) {
  const f = node.floor;
  let band;
  if (node.type === 'boss') band = 'boss';
  else if (node.type === 'elite') band = 'elite';
  else if (f <= 1) band = 'early';
  else if (f <= 4) band = 'mid';
  else band = 'late';
  return run.rng.pick(ENCOUNTERS[band]);
}

export function startCombat(run, node) {
  const ids = encounterFor(run, node);
  const enemies = ids.map((id, i) => {
    const def = CREATURES[id];
    const hp = run.rng.int(def.hp[0], def.hp[1]) + (node.type === 'elite' ? 8 : 0);
    return {
      key: `${id}-${i}`, id, name: def.name, art: def.art, tint: def.tint,
      hp, maxHp: hp, block: 0, str: 0, vuln: 0, weak: 0, poison: 0,
      boss: !!def.boss, intent: rollIntent(run.rng, def),
    };
  });
  const combat = {
    nodeId: node.id, nodeType: node.type, enemies,
    drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, block: 0, str: 0, vuln: 0, weak: 0,
    storm: 0, energyPerTurn: 0, turn: 0, firstAttackDone: false,
    floaters: [], selected: -1, over: false,
  };
  run.combat = combat;
  // Relic openers.
  if (run.relics.includes('brass-compass')) combat.block += 4;
  if (run.relics.includes('sailors-knot')) combat.str += 1;
  if (run.relics.includes('widow-veil')) for (const e of enemies) e.weak += 1;
  beginPlayerTurn(run, true);
  pushLog(run, `${enemies.map((e) => e.name).join(' & ')} block${enemies.length > 1 ? '' : 's'} the stair.`);
  return combat;
}

function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
      pushLog(run, 'Discard shuffled back into the deck.');
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
    else c.discard.push(c.drawPile.pop());
  }
}

function beginPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn++;
  run.stats.turns++;
  c.block = first ? c.block : 0;
  c.energy = c.maxEnergy + c.energyPerTurn;
  if (first && run.relics.includes('oil-flask')) c.energy += 1;
  if (c.storm > 0) {
    for (const e of c.enemies) if (e.hp > 0) hurtEnemy(run, e, c.storm, 'storm');
  }
  let draw = 5;
  if (first && run.relics.includes('gull-feather')) draw += 1;
  drawCards(run, draw);
  c.selected = -1;
}

export function intentText(enemy) {
  const m = enemy.intent;
  if (m.kind === 'attack') {
    let dmg = m.dmg + enemy.str;
    if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
    return m.hits ? `${dmg}×${m.hits}` : `${dmg}`;
  }
  if (m.kind === 'defend') return `${m.block}`;
  if (m.kind === 'buff') return `+${m.str} STR`;
  const bits = [];
  if (m.weak) bits.push(`${m.weak} Weak`);
  if (m.vuln) bits.push(`${m.vuln} Vuln`);
  return bits.join(' · ');
}

function hurtEnemy(run, enemy, raw, kind = 'hit') {
  const c = run.combat;
  let dmg = raw;
  if (kind === 'hit' && enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const through = dmg - blocked;
  enemy.hp -= through;
  run.stats.damageDealt += through;
  float(c, enemy.key, through > 0 ? `-${through}` : 'Blocked', through > 0 ? kind : 'block');
  if (enemy.hp <= 0 && !enemy.counted) {
    enemy.counted = true;
    run.stats.kills++;
    float(c, enemy.key, 'Extinguished!', 'kill');
    pushLog(run, `${enemy.name} goes dark.`);
  }
  return through;
}

function hurtPlayer(run, raw) {
  const c = run.combat;
  let dmg = raw;
  if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked;
  const through = dmg - blocked;
  run.hp -= through;
  float(c, 'keeper', through > 0 ? `-${through}` : 'Blocked', through > 0 ? 'hurt' : 'block');
  return through;
}

export function livingEnemies(run) {
  return run.combat.enemies.filter((e) => e.hp > 0);
}

// Play hand[index]; targetKey required for single-target attacks.
// Returns 'victory' | 'defeat' | 'ok' | 'illegal'.
export function playCard(run, index, targetKey = null) {
  const c = run.combat;
  if (!c || c.over) return 'illegal';
  const inst = c.hand[index];
  if (!inst) return 'illegal';
  const def = CARD_BY_ID[inst.id];
  const fx = cardFx(inst);
  const cost = cardCost(inst);
  if (cost > c.energy) return 'illegal';
  const living = livingEnemies(run);
  let targets = [];
  if (def.type === 'attack') {
    if (fx.aoe) targets = living;
    else {
      const t = living.find((e) => e.key === targetKey) ?? living[0];
      if (!t) return 'illegal';
      targets = [t];
    }
  }
  c.energy -= cost;
  c.hand.splice(index, 1);
  run.stats.cardsPlayed++;
  c.selected = -1;

  if (def.type === 'attack') {
    const hits = fx.hits ?? 1;
    for (const t of targets) {
      for (let h = 0; h < hits && t.hp > 0; h++) {
        let dmg = (fx.dmg ?? 0) + c.str;
        if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
        hurtEnemy(run, t, Math.max(0, dmg));
      }
      if (t.hp > 0) {
        if (fx.vuln) { t.vuln += fx.vuln; float(c, t.key, `+${fx.vuln} Vuln`, 'debuff'); }
        if (fx.weak) { t.weak += fx.weak; float(c, t.key, `+${fx.weak} Weak`, 'debuff'); }
        if (fx.poison) { t.poison += fx.poison; float(c, t.key, `+${fx.poison} Poison`, 'poison'); }
      }
    }
    if (!c.firstAttackDone && run.relics.includes('amber-lens')) {
      for (const t of targets) if (t.hp > 0) t.vuln += 1;
    }
    c.firstAttackDone = true;
  } else {
    if (fx.aoePoison) for (const t of living) { t.poison += fx.poison; float(c, t.key, `+${fx.poison} Poison`, 'poison'); }
    if (fx.aoeWeak) for (const t of living) t.weak += fx.weak ?? 0;
    if (fx.vuln && !fx.aoePoison) {
      const t = living.find((e) => e.key === targetKey) ?? living[0];
      if (t) { t.vuln += fx.vuln; float(c, t.key, `+${fx.vuln} Vuln`, 'debuff'); }
    }
  }
  if (fx.block) { c.block += fx.block; float(c, 'keeper', `+${fx.block} Block`, 'block'); }
  if (fx.str) { c.str += fx.str; float(c, 'keeper', `+${fx.str} STR`, 'buff'); }
  if (fx.storm) { c.storm += fx.storm; float(c, 'keeper', `Storm ${c.storm}`, 'buff'); }
  if (fx.energyPerTurn) { c.energyPerTurn += fx.energyPerTurn; float(c, 'keeper', '+1 Energy/turn', 'buff'); }
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) {
    const healed = Math.min(run.maxHp - run.hp, fx.heal);
    run.hp += healed;
    float(c, 'keeper', `+${healed} HP`, 'heal');
  }
  if (fx.selfDmg) hurtPlayer(run, fx.selfDmg);
  if (fx.draw) drawCards(run, fx.draw);

  if (def.type === 'power' || fx.exhaust) c.exhaustPile.push(inst);
  else c.discard.push(inst);

  pushLog(run, `Played ${def.name}${inst.up ? '+' : ''}.`);
  return checkEnd(run);
}

function checkEnd(run) {
  const c = run.combat;
  if (run.hp <= 0) { c.over = true; return 'defeat'; }
  if (livingEnemies(run).length === 0) { c.over = true; return 'victory'; }
  return 'ok';
}

// Discard the hand, let every living enemy act on its intent, tick poison
// and statuses, then open the next player turn.
export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over) return 'illegal';
  c.discard.push(...c.hand);
  c.hand = [];
  c.selected = -1;
  // Keeper statuses tick down AFTER the enemy phase, so a Vulnerable the
  // creatures applied last round still amplifies this round's attacks.

  for (const e of livingEnemies(run)) {
    if (e.poison > 0) {
      e.hp -= e.poison;
      float(c, e.key, `-${e.poison} Poison`, 'poison');
      e.poison--;
      if (e.hp <= 0 && !e.counted) { e.counted = true; run.stats.kills++; }
      if (e.hp <= 0) continue;
    }
    const m = e.intent;
    if (m.kind === 'attack') {
      const hits = m.hits ?? 1;
      for (let h = 0; h < hits; h++) {
        let dmg = m.dmg + e.str;
        if (e.weak > 0) dmg = Math.floor(dmg * 0.75);
        hurtPlayer(run, Math.max(0, dmg));
        if (run.hp <= 0) return checkEnd(run);
      }
      pushLog(run, `${e.name}: ${m.label}.`);
    } else if (m.kind === 'defend') {
      e.block += m.block;
      float(c, e.key, `+${m.block} Block`, 'block');
    } else if (m.kind === 'buff') {
      e.str += m.str;
      float(c, e.key, `+${m.str} STR`, 'buff');
    } else if (m.kind === 'debuff') {
      if (m.weak) { c.weak += m.weak; float(c, 'keeper', `+${m.weak} Weak`, 'debuff'); }
      if (m.vuln) { c.vuln += m.vuln; float(c, 'keeper', `+${m.vuln} Vuln`, 'debuff'); }
    }
    if (e.vuln > 0) e.vuln--;
    if (e.weak > 0) e.weak--;
    e.intent = rollIntent(run.rng, CREATURES[e.id]);
  }
  if (c.vuln > 0) c.vuln--;
  if (c.weak > 0) c.weak--;
  const end = checkEnd(run);
  if (end !== 'ok') return end;
  beginPlayerTurn(run);
  return checkEnd(run); // a Storm Lantern can finish the fight at dawn
}

export function combatReward(run) {
  const c = run.combat;
  let gold = c.nodeType === 'boss' ? 120 : c.nodeType === 'elite' ? run.rng.int(45, 65) : run.rng.int(16, 28);
  if ((c.nodeType === 'elite' || c.nodeType === 'boss') && run.relics.includes('sunken-bell')) gold += 40;
  return gold;
}
