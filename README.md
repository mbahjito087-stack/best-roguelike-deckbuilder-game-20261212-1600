# 🏮 LANTERN BELOW — a roguelike deckbuilder

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/mbahjito087-stack/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/mbahjito087-stack/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

The lighthouse sank ninety years ago, but its lamp still burns at the top of
nine drowned floors — lit for the wrong ships, by something that calls itself
the Abyss Warden. You are the keeper. Climb the tower room by room, build a
deck out of lens, tide and gull-signals, read each creature's intent before
it lands, and put the light right.

## The run

- **A branching tower map** — nine floors of battles, elites, strange events,
  rest landings and a drowned pedlar, ending in the Warden's lamp room.
  Every path is a choice; the map shows the road ahead.
- **Turn-based card combat** — 3 Energy, a five-card hand, draw / discard /
  exhaust piles, Block, and enemy intents (attack, defend, buff, debuff)
  printed over every creature before it acts.
- **A real deck to build** — 28 cards across attack / skill / power and three
  rarities: multi-hit dives, poison brine, storm lanterns that strike every
  turn, an everburning wick that pays Energy forever. Draft 1 of 3 after
  every fight, upgrade at rest sites, thin the deck at the shop.
- **Relics and bargains** — 8 passive relics from elites and the pedlar, and
  event rooms with honest prices: a bell that trades HP for a relic, a gull
  with a ledger, the keeper who climbed before you.
- **Statuses that plan back** — Vulnerable, Weak, Poison and Strength on both
  sides, damage numbers that land, and a boss whose Trident Rain makes Block
  arithmetic matter.
- **Seeded towers** — `?seed=anything` replays the exact same map, shuffles
  and rewards. Win and lose screens score the run and offer the rematch.

## Controls

Mouse: click a card, then click an enemy (skills and powers play at once).
Keyboard: `1`–`5` select a card, `E` / `Enter` ends the turn, `D` views your
deck, `Esc` cancels, `M` mutes the WebAudio synth. All art is procedural SVG
drawn in code; all sound is oscillators. No network, no build step.

## Run it

```sh
node serve.ts            # http://localhost:8077  (try ?seed=first-light)
```

…or open `game/index.html` in desktop Chrome. To photograph the dossier
states, load `?shot=cover`, `?shot=map`, `?shot=reward` or `?shot=boss`
(see `shots.json`).

## Hand it in (make.fun)

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory
(`/output` in the grader) and writes `dossier.json` with the kit's
`buildDossier` from `vendor/makefun-game.ts`.

## Layout

| Path | Job |
| --- | --- |
| `game/index.html` | Page shell: stage, sea backdrop, module entry |
| `game/src/style.css` | Deep-sea brass-and-lamplight styling, cards, map, HUD |
| `game/src/cards.js` | 28 cards, 8 relics, 7 creatures, encounter tables (pure data) |
| `game/src/rng.js` | Seeded RNG — a run is its seed string |
| `game/src/state.js` | Run state and nine-floor branching map generation |
| `game/src/combat.js` | Turn engine: intents, statuses, piles, damage floaters |
| `game/src/events.js` | Card drafts, shop stock, event-room bargains |
| `game/src/art.js` | Procedural SVG portraits for keeper and creatures |
| `game/src/audio.js` | WebAudio oscillator sound effects |
| `game/src/render.js` | One DOM renderer per screen (title/map/combat/reward/shop/rest/event/end) |
| `game/src/main.js` | Boot, input delegation, room flow, `?shot=` screenshot rig |
| `main.ts` / `serve.ts` | make.fun hand-in program / local static server |
| `screenshots/` | Four real browser renders of the game |
| `vendor/makefun-game.ts` | The kit's dossier library, unchanged |

Built for the make.fun bounty
[best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).
New to make.fun? Join with referral code `2behakk4`:
https://make.fun/r/2behakk4

MIT licensed — see `LICENSE`.
