# AETHER VALE — Open World Quest

[![make.fun bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/refanda/aether-vale-open-world/rank.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/refanda/aether-vale-open-world/reward.svg)](https://make.fun/c/best-open-world-game-20261224-0000)

An entry for the [make.fun best open world game bounty](https://make.fun/bounty/best-open-world-game-20261224-0000).

Cross a five-biome vale — Frostpeak, Dragonwood, Emberfall City, Mirror Lake and the
Sunscar Desert — on foot or riding Blaze the horse. Follow the golden route between
labelled landmarks, gather 5 sky crystals for Elder Mira, level up, talk to named
villagers, check your inventory and big map, then face Vexalith, terror of Dragonwood.

## Play

Serve `game/` with any static HTTP server (or run `node serve.ts`) and open it in a
desktop browser. No network, no build step.

- **WASD / arrows** — move
- **SPACE** — attack
- **F** — mount / dismount Blaze the horse
- **E** — talk to villagers
- **I / M** — inventory and big map
- Touch: drag left side to move, tap right side to attack

## Layout

- `game/index.html` + `game/src/` — the game (`world.js` map data, `render.js`
  painting, `hud.js` interface, `main.js` loop and quest logic)
- `screenshots/` — four staged renders (`?shot=1` to `?shot=4`)
- `main.ts` — hands `game/` and `screenshots/` to `/output` with the dossier
- `vendor/makefun-game.ts` — the kit library, unchanged

MIT licensed.
