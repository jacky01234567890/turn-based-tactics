[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/jacky01234567890/turn-based-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/jacky01234567890/turn-based-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)

# Ashen Banner — Tactics of the Ember Vale

A complete turn-based tactics game in the browser: six banner heroes,
three chapters, and one hollow warlord. Grid movement over terrain that
matters, combat forecasts with counters and crits, a scoring enemy AI,
procedural art and sound — no libraries, no network, no assets.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` statically).

- **Select & move** — click a blue-ringed unit. Blue tiles are movement,
  red tiles where it can strike after moving; the path previews on hover.
- **Attack** — after moving, click a foe in range. The forecast shows
  damage, hit %, crit % and the counterattack before you commit. Units
  with Speed +4 over their foe strike twice.
- **Terrain** — forest +20 avoid/+1 def (cost 2), hill +15 avoid/+1 def
  and +10 hit from the crest, village +2 def and heals 4 HP a turn,
  rivers and crags impassable, one stone bridge in Chapter II.
- **Classes** — Knight (wall), Cavalier (move 7 flanker), Myrmidon
  (crit duelist), Archer (range 2 only), Ember Mage (pierces half
  armour, range 1–2), Cleric (heals 12).
- **Enemy phase** — End Turn (E). The Hollow Company scores every
  reachable attack: kills, wounded prey, your cleric and Ser Aldric
  are prized; counterattack suicide is avoided. If Ser Aldric falls,
  the chapter is lost.
- **Keys** — arrows/WASD cursor, Enter confirm, Esc cancel, Tab next
  unit, E end turn, H help, M mute, R restart chapter.
- `?seed=N` makes combat rolls replay exactly; `?shot=cover|enemy|map|title`
  stages the screenshot states.

## Source layout

| File | Job |
| --- | --- |
| `game/index.html` | Page shell and CSS; loads the module entry |
| `game/js/main.js` | Boot, frame loop, animation queue, screen routing |
| `game/js/state.js` | Single game-state object, chapter setup |
| `game/js/maps.js` | Three chapter maps, deployments, objectives |
| `game/js/terrain.js` | Terrain costs, shelter bonuses, descriptions |
| `game/js/units.js` | Eleven unit classes: stats and silhouettes |
| `game/js/pathfinding.js` | Dijkstra movement ranges, attack rings |
| `game/js/combat.js` | Forecasts, strikes, counters, doubling, healing |
| `game/js/ai.js` | Enemy scoring: expected damage vs counter risk |
| `game/js/actions.js` | Turn flow: select, move, menus, phases, win/lose |
| `game/js/input.js` | Mouse + keyboard control |
| `game/js/render-board.js` | Procedural terrain painting, range overlays |
| `game/js/render-units.js` | Chibi figures, HP bars, effects, floaters |
| `game/js/render-hud.js` | Top bar, unit card, forecast, log, buttons |
| `game/js/screens.js` | Title, chapter intro, victory/defeat, help |
| `game/js/effects.js` | Particles, slashes, rings, floating text |
| `game/js/audio.js` | Procedural WebAudio sound effects |
| `game/js/rng.js` | Seeded RNG and tile hashing |
| `game/js/staging.js` | Deterministic screenshot states |
| `main.ts` | Hands the entry in: copies files, writes dossier |
| `vendor/makefun-game.ts` | make.fun dossier library (kit copy, unchanged) |

## Handing in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed; see `LICENSE`.
