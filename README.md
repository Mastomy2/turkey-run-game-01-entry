# Turkey Run: The Great Escape

[![make.fun competition](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![make.fun rank](https://make.fun/badge/turkey-run-game-01/Mastomy2/turkey-run-game-01-entry/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![make.fun reward](https://make.fun/badge/turkey-run-game-01/Mastomy2/turkey-run-game-01-entry/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

**Turkey Run: The Great Escape** is an original arcade runner: Thanksgiving is
coming, and you are the dinner. A turkey sprints across an autumn farm at golden
hour, outrunning the farmer with his pitchfork, jumping the hot ovens, fences and
hay bales, sliding under the spinning carving knives, grabbing corn cobs and the
golden feather — and reaching the forest gate 1,200 metres down the road before
the farmer catches it.

## Playing it

Serve `game/` with any static server (`node serve.ts`, then
http://localhost:8080) and play in desktop Chrome. No build step, no network
requests — every script, sound and pixel is a file under `game/` or generated
at run time.

- **SPACE / ↑ / W / click** — jump
- **↓ / S** — slide (duck under the carving knives)
- **P** — pause, **R** — restart, **Enter** — start / restart

## The run

- **Score** — corn is worth 10, a dodged obstacle 5, the golden feather 50.
- **Distance** — the HUD progress bar runs to the forest gate at 1,200 m.
  Reach it and you escape; the end screen says so, with your score.
- **Lives** — three hearts. Every hit costs one and lets the farmer lunge
  closer. Lose them all — or let the farmer catch up — and you are caught.
- **The farmer** — the red meter in the HUD shows how close he is. Running
  clean pulls you ahead; every corn cob buys a little more room.

## Files

- `game/index.html` — the page; `game/src/` holds one job per file:
  `config.js` (tuning + palette), `random.js` (seeded runs), `input.js`
  (keyboard + mouse), `world.js` (turkey, farmer, obstacles, scoring),
  `render.js` (all canvas art, HUD and screens), `sound.js` (synthesized
  effects), `shots.js` (screenshot staging), `main.js` (boot + game loop).
- `screenshots/` — 1-title, 2-chase, 3-escape, 4-caught: real renders of the
  game's own code, staged with `?shot=` and the same seed.
- `main.ts` — the program that hands the game in (Node 22).
