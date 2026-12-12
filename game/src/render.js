// DOM renderer for LANTERN BELOW. One function per screen; main.js owns the
// state and re-renders after every action. Interactive elements carry
// data-action attributes and main.js delegates all clicks/keys centrally.

import { CARD_BY_ID, RELIC_BY_ID, cardCost, cardText } from './cards.js';
import { creatureSvg, keeperSvg, ROOM_GLYPH, INTENT_GLYPH } from './art.js';
import { intentText } from './combat.js';
import { nodeById, reachableIds, runScore } from './state.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (ch) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

export function cardHtml(inst, opts = {}) {
  const def = CARD_BY_ID[inst.id];
  const cost = cardCost(inst);
  const cls = ['card', `type-${def.type}`, `rarity-${def.rarity}`];
  if (opts.selected) cls.push('selected');
  if (opts.unplayable) cls.push('unplayable');
  if (opts.mini) cls.push('mini');
  const attrs = opts.action
    ? `data-action="${opts.action}" data-index="${opts.index ?? ''}" tabindex="0" role="button"`
    : '';
  const keyHint = opts.keyHint ? `<span class="key-hint">${opts.keyHint}</span>` : '';
  return `<div class="${cls.join(' ')}" ${attrs} title="${esc(def.flavour)}">
    <span class="card-cost">${cost}</span>${keyHint}
    <div class="card-name">${esc(def.name)}${inst.up ? '<span class="up">+</span>' : ''}</div>
    <div class="card-art art-${def.type}"><span>${def.type === 'attack' ? '⚔' : def.type === 'power' ? '✦' : '⛨'}</span></div>
    <div class="card-type">${def.type} · ${def.rarity}</div>
    <div class="card-text">${esc(cardText(inst))}</div>
  </div>`;
}

function statusPills(e) {
  const pills = [];
  if (e.block > 0) pills.push(`<span class="pill block">⛨ ${e.block}</span>`);
  if (e.str) pills.push(`<span class="pill str">▲ ${e.str} STR</span>`);
  if (e.vuln > 0) pills.push(`<span class="pill vuln">Vuln ${e.vuln}</span>`);
  if (e.weak > 0) pills.push(`<span class="pill weak">Weak ${e.weak}</span>`);
  if (e.poison > 0) pills.push(`<span class="pill poison">☠ ${e.poison}</span>`);
  return pills.length ? `<div class="pills">${pills.join('')}</div>` : '';
}

function hpBar(hp, max, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / max) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div>
    <span class="hptext">${Math.max(0, hp)} / ${max}</span></div>`;
}

function floatersHtml(combat, target) {
  return combat.floaters
    .filter((f) => f.target === target)
    .map((f, i) => `<span class="floater kind-${f.kind}" style="animation-delay:${i * 0.13}s;left:${38 + (i % 3) * 14}%">${esc(f.text)}</span>`)
    .join('');
}

function hud(run, muted) {
  const floor = run.atNode === null ? 0 : nodeById(run.map, run.atNode).floor + 1;
  const relics = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.glyph}</span>`;
  }).join('');
  return `<header class="hud">
    <div class="hud-brand">🏮 LANTERN BELOW</div>
    <div class="hud-item hp">♥ ${Math.max(0, run.hp)}/${run.maxHp}</div>
    <div class="hud-item gold">◈ ${run.gold} gold</div>
    <div class="hud-item">Floor ${floor}/9</div>
    <div class="hud-item" data-action="view-deck" role="button" tabindex="0" title="View your deck">🂠 Deck ${run.deck.length}</div>
    <div class="hud-relics">${relics || '<span class="relic-none">no relics yet</span>'}</div>
    <div class="hud-seed">seed ${esc(run.seed)}</div>
    <button class="hud-btn" data-action="mute" title="Toggle sound (M)">${muted ? '🔇' : '🔊'}</button>
  </header>`;
}

function logHtml(run) {
  return `<div class="log">${run.log.map((l) => `<div>${esc(l)}</div>`).join('')}</div>`;
}

// ------------------------------------------------------------------ title
function titleScreen(run) {
  return `<section class="screen title-screen">
    <div class="title-lamp">🏮</div>
    <h1>LANTERN BELOW</h1>
    <p class="title-sub">The lighthouse sank. Its lamp still burns at the top of nine
    drowned floors — and something up there is keeping it lit for the wrong ships.
    Climb, keeper. Build your deck from lens, tide and gull-signals, and put the light right.</p>
    <div class="title-how">
      <div><b>⚔ Fight</b><span>Play cards with Energy. Read enemy intents before they land.</span></div>
      <div><b>🂠 Build</b><span>Draft 1 of 3 cards after every fight. Rest, shop, gamble at events.</span></div>
      <div><b>♛ Ascend</b><span>Choose your path up the tower. The Abyss Warden waits on floor 9.</span></div>
    </div>
    <button class="big-btn" data-action="start">Begin the climb</button>
    <p class="title-keys">Mouse or keys 1–5 select a card · click an enemy to strike · E ends turn · M mutes</p>
  </section>`;
}

// -------------------------------------------------------------------- map
function mapScreen(run) {
  const reach = new Set(reachableIds(run));
  const W = 880, H = 560, padX = 90, padY = 44;
  const pos = (n) => ({
    x: padX + ((n.col + 0.5 + n.jitter * 0.4) / n.cols) * (W - padX * 2),
    y: H - padY - (n.floor / 8) * (H - padY * 2),
  });
  let edges = '';
  for (const row of run.map) for (const n of row) {
    for (const toId of n.next) {
      const a = pos(n), b = pos(nodeById(run.map, toId));
      const live = run.atNode === n.id && reach.has(toId);
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="edge${live ? ' live' : ''}${n.cleared ? ' done' : ''}"/>`;
    }
  }
  let nodes = '';
  for (const row of run.map) for (const n of row) {
    const p = pos(n);
    const cls = ['map-node', `room-${n.type}`];
    if (reach.has(n.id)) cls.push('reachable');
    if (run.atNode === n.id) cls.push('here');
    if (n.cleared) cls.push('cleared');
    const action = reach.has(n.id) ? `data-action="enter-node" data-index="${n.id}" role="button" tabindex="0"` : '';
    nodes += `<div class="${cls.join(' ')}" style="left:${p.x}px;top:${p.y}px" ${action}
      title="Floor ${n.floor + 1}: ${n.type}">
      <span class="node-glyph">${ROOM_GLYPH[n.type]}</span>
      <span class="node-label">${n.type}</span></div>`;
  }
  return `<section class="screen map-screen">
    <div class="map-wrap" style="width:${W}px;height:${H}px">
      <svg class="map-edges" width="${W}" height="${H}">${edges}</svg>${nodes}
      <div class="map-floor-tag" style="top:6px">♛ Floor 9 — the lamp room</div>
      <div class="map-floor-tag" style="bottom:2px">Floor 1 — the flooded door</div>
    </div>
    <aside class="side-panel">
      <h2>The Sunken Tower</h2>
      <p>${run.atNode === null
        ? 'Three stairs rise from the floodwater. Pick one.'
        : 'The stair behind you is dark. Choose the next room — lit doors are within reach.'}</p>
      <ul class="legend">
        <li><span class="lg room-battle">⚔</span> Battle — draft a card</li>
        <li><span class="lg room-elite">☠</span> Elite — relic + rich spoils</li>
        <li><span class="lg room-event">?</span> Event — a strange bargain</li>
        <li><span class="lg room-rest">☾</span> Rest — heal or polish a card</li>
        <li><span class="lg room-shop">◈</span> Shop — cards, relics, removals</li>
        <li><span class="lg room-boss">♛</span> Boss — the Abyss Warden</li>
      </ul>
      ${logHtml(run)}
    </aside>
  </section>`;
}

// ----------------------------------------------------------------- combat
function combatScreen(run) {
  const c = run.combat;
  const enemies = c.enemies.map((e) => {
    const dead = e.hp <= 0;
    const intent = dead ? '' : `<div class="intent kind-${e.intent.kind}" title="${esc(e.intent.label)}">
        <span class="intent-glyph">${INTENT_GLYPH[e.intent.kind]}</span>
        <span class="intent-num">${esc(intentText(e))}</span>
        <span class="intent-label">${esc(e.intent.label.trim())}</span></div>`;
    return `<div class="enemy${dead ? ' dead' : ''}${e.boss ? ' boss' : ''}"
        data-action="target" data-index="${e.key}" role="button" tabindex="0">
      ${intent}
      <div class="portrait-wrap">${creatureSvg(e.art, e.tint)}${floatersHtml(c, e.key)}</div>
      <div class="enemy-name">${esc(e.name)}</div>
      ${hpBar(e.hp, e.maxHp, 'enemy-hp')}
      ${statusPills(e)}
    </div>`;
  }).join('');
  const keeperPills = statusPills({ block: c.block, str: c.str, vuln: c.vuln, weak: c.weak, poison: 0 });
  const hand = c.hand.map((inst, i) => cardHtml(inst, {
    action: 'card', index: i, selected: c.selected === i,
    unplayable: cardCost(inst) > c.energy, keyHint: i < 5 ? String(i + 1) : '',
  })).join('');
  const hint = c.selected >= 0
    ? 'Choose a target — click an enemy (Esc to cancel)'
    : 'Click a card, then an enemy. Skills and powers play at once.';
  return `<section class="screen combat-screen">
    <div class="arena">
      <div class="keeper">
        <div class="portrait-wrap">${keeperSvg()}${floatersHtml(c, 'keeper')}</div>
        <div class="enemy-name">The Keeper</div>
        ${hpBar(run.hp, run.maxHp, 'keeper-hp')}
        ${keeperPills}
        ${c.storm ? `<div class="pills"><span class="pill storm">✦ Storm ${c.storm}</span></div>` : ''}
      </div>
      <div class="enemies">${enemies}</div>
    </div>
    <div class="combat-bar">
      <div class="energy-orb" title="Energy"><span>${c.energy}</span><small>/ ${c.maxEnergy + c.energyPerTurn}</small></div>
      <div class="pile" title="Draw pile">🂠<b>${c.drawPile.length}</b><small>draw</small></div>
      <div class="pile" title="Discard pile">♻<b>${c.discard.length}</b><small>discard</small></div>
      <div class="pile" title="Exhausted this combat">✕<b>${c.exhaustPile.length}</b><small>exhaust</small></div>
      <div class="turn-tag">Turn ${c.turn}<span>${hint}</span></div>
      <button class="end-turn" data-action="end-turn">End Turn ⏎</button>
    </div>
    <div class="hand">${hand || '<div class="hand-empty">No cards in hand — end the turn.</div>'}</div>
  </section>`;
}

// ----------------------------------------------------------------- reward
function rewardScreen(run) {
  const r = run.reward;
  const cards = r.cards.map((inst, i) =>
    `<div class="reward-slot">${cardHtml(inst, { action: 'take-card', index: i })}</div>`).join('');
  const relic = r.relic
    ? `<div class="reward-relic">Relic claimed: <b>${RELIC_BY_ID[r.relic].glyph} ${esc(RELIC_BY_ID[r.relic].name)}</b>
       — ${esc(RELIC_BY_ID[r.relic].text)}</div>` : '';
  return `<section class="screen panel-screen">
    <h2>${r.boss ? 'The lamp is yours again' : 'The stair is clear'}</h2>
    <p class="panel-sub">Spoils: <b class="gold-text">◈ ${r.gold} gold</b>${r.healed ? ` · Tide Pearl healed ${r.healed} HP` : ''}</p>
    ${relic}
    <p class="panel-sub">Add one card to your deck (${run.deck.length} cards), or leave them all:</p>
    <div class="reward-row">${cards}</div>
    <button class="big-btn ghost" data-action="skip-reward">Skip — keep the deck lean</button>
  </section>`;
}

// ------------------------------------------------------------------- shop
function shopScreen(run) {
  const s = run.shop;
  const cards = s.cards.map((slot, i) => slot.sold
    ? '<div class="shop-sold">sold</div>'
    : `<div class="shop-slot">${cardHtml(slot.inst, { action: 'buy-card', index: i })}
       <div class="price${run.gold < slot.price ? ' cant' : ''}">◈ ${slot.price}</div></div>`).join('');
  const relic = s.relic
    ? (s.relic.sold ? '<div class="shop-sold">relic sold</div>'
      : `<button class="shop-relic" data-action="buy-relic">
           <span class="shop-relic-glyph">${RELIC_BY_ID[s.relic.id].glyph}</span>
           <b>${esc(RELIC_BY_ID[s.relic.id].name)}</b>
           <span>${esc(RELIC_BY_ID[s.relic.id].text)}</span>
           <span class="price${run.gold < s.relic.price ? ' cant' : ''}">◈ ${s.relic.price}</span>
         </button>`)
    : '';
  const remove = s.removed
    ? '<div class="shop-sold">removal used</div>'
    : `<button class="shop-remove" data-action="remove-card">
         ✂ Remove a card from your deck <span class="price${run.gold < 50 ? ' cant' : ''}">◈ 50</span></button>`;
  const deckPick = s.pickingRemoval
    ? `<div class="deck-grid">${run.deck.map((inst, i) =>
        cardHtml(inst, { action: 'confirm-remove', index: i, mini: true })).join('')}</div>`
    : '';
  return `<section class="screen panel-screen shop-screen">
    <h2>◈ The Drowned Pedlar</h2>
    <p class="panel-sub">“Everything's waterproof, keeper. Even the prices.” You hold <b class="gold-text">◈ ${run.gold}</b>.</p>
    <div class="reward-row">${cards}</div>
    <div class="shop-row">${relic}${remove}</div>
    ${deckPick}
    <button class="big-btn" data-action="leave-shop">Leave the pedlar</button>
  </section>`;
}

// ------------------------------------------------------------------- rest
function restScreen(run) {
  const heal = Math.floor(run.maxHp * 0.3);
  const upgradable = run.deck.map((inst, i) => ({ inst, i })).filter(({ inst }) => !inst.up);
  return `<section class="screen panel-screen">
    <h2>☾ A Dry Landing</h2>
    <p class="panel-sub">A brazier, a kettle, and a moment the sea cannot reach. HP ${run.hp}/${run.maxHp}.</p>
    <div class="choice-row">
      <button class="choice" data-action="rest-heal"><b>Rest</b><span>Heal ${heal} HP by the brazier.</span></button>
      <button class="choice" data-action="rest-upgrade"><b>Polish</b><span>Upgrade one card forever (it gains +).</span></button>
    </div>
    ${run.restPicking ? `<p class="panel-sub">Choose a card to polish:</p>
      <div class="deck-grid">${upgradable.map(({ inst, i }) =>
        cardHtml(inst, { action: 'confirm-upgrade', index: i, mini: true })).join('') ||
        '<p>Every card already shines.</p>'}</div>` : ''}
  </section>`;
}

// ------------------------------------------------------------------ event
function eventScreen(run) {
  const ev = run.event;
  const choices = ev.choices.map((ch, i) =>
    `<button class="choice" data-action="event-choice" data-index="${i}">
       <b>${esc(ch.label)}</b><span>${esc(ch.detail)}</span></button>`).join('');
  return `<section class="screen panel-screen">
    <div class="event-glyph">?</div>
    <h2>${esc(ev.title)}</h2>
    <p class="panel-sub event-body">${esc(ev.body)}</p>
    <div class="choice-row">${choices}</div>
  </section>`;
}

// --------------------------------------------------------------- end runs
function summaryHtml(run, won) {
  const s = run.stats;
  const floor = run.atNode === null ? 0 : nodeById(run.map, run.atNode).floor + 1;
  return `<div class="summary">
    <div><b>${floor}/9</b><span>floors climbed</span></div>
    <div><b>${s.kills}</b><span>creatures extinguished</span></div>
    <div><b>${s.cardsPlayed}</b><span>cards played</span></div>
    <div><b>${run.deck.length}</b><span>cards in deck</span></div>
    <div><b>${run.relics.length}</b><span>relics held</span></div>
    <div><b>${runScore(run)}</b><span>final score</span></div>
  </div>
  <p class="panel-sub">Seed <b>${esc(run.seed)}</b> — replay it with <code>?seed=${esc(run.seed)}</code>,
  or roll a fresh tower.</p>
  <div class="choice-row">
    <button class="big-btn" data-action="restart-same">Climb this seed again</button>
    <button class="big-btn ghost" data-action="restart-new">New random tower</button>
  </div>`;
}

function endScreen(run, won) {
  return `<section class="screen panel-screen end-screen ${won ? 'won' : 'lost'}">
    <div class="title-lamp">${won ? '🌅' : '🌊'}</div>
    <h2>${won ? 'Dawn, Correctly Lit' : 'The Light Goes Under'}</h2>
    <p class="panel-sub event-body">${won
      ? 'The Warden folds into foam. You trim the great wick, and for the first time in ninety years the beam sweeps the water the way it should — warning ships away from the rocks, not onto them.'
      : 'The water takes the stairs one by one. Somewhere below, a lamp is still burning for the wrong ships. Another keeper will climb.'}</p>
    ${summaryHtml(run, won)}
  </section>`;
}

function deckOverlay(run) {
  const sorted = run.deck.slice().sort((a, b) =>
    CARD_BY_ID[a.id].name.localeCompare(CARD_BY_ID[b.id].name));
  return `<div class="overlay" data-action="close-deck">
    <div class="overlay-box">
      <h2>Your deck — ${run.deck.length} cards</h2>
      <div class="deck-grid">${sorted.map((inst) => cardHtml(inst, { mini: true })).join('')}</div>
      <button class="big-btn" data-action="close-deck">Back</button>
    </div></div>`;
}

export function render(run, ui) {
  const screens = {
    title: titleScreen, map: mapScreen, combat: combatScreen,
    reward: rewardScreen, shop: shopScreen, rest: restScreen,
    event: eventScreen,
    win: (r) => endScreen(r, true), lose: (r) => endScreen(r, false),
  };
  const body = (screens[run.screen] ?? mapScreen)(run);
  document.getElementById('app').innerHTML =
    hud(run, ui.muted) + body + (ui.deckOpen ? deckOverlay(run) : '');
}
