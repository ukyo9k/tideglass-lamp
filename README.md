# The Tideglass Lamp

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/ukyo9k/tideglass-lamp/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/ukyo9k/tideglass-lamp/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A tiny original point and click game, made for the make.fun
**best-point-and-click-game-20261206-2000** bounty. No build step, no network:
serve `game/` with any static server and open `game/index.html`.

## The story

Night is falling on Marrow Bay and the Tideglass Lamp is dark. Wren Alder,
keeper of the lighthouse, has one stormy evening to bring the light back —
with a brass key, a can of oil, a flint striker, and one very opinionated cat.

## How to play

- **Click the glowing spots.** The lamp, the locked cabinet, and Pip the cat
  all answer back — Wren remembers what you have already done.
- **Hold an item, then use it.** Click an item in the satchel to hold it,
  then click where it belongs: oil into the lamp, the key into the cabinet
  lock, the striker onto the oiled lamp.
- **The puzzle, in three steps:** oil the lamp, unlock the cabinet for the
  flint striker, strike the lamp alight. Pip supervises throughout.
- **Keyboard:** `1` lamp, `2` cabinet, `3` Pip, `4`/`5`/`6` hold a satchel
  item, `R` start over.

## What is in here

- `game/index.html` — the page; `game/style.css` — the page styling.
- `game/src/world.js` — the state and the puzzle rules.
- `game/src/render.js` — all the painting: the room, Wren, Pip, the lamp.
- `game/src/dialogue.js` — every word the game speaks.
- `game/src/input.js` — mouse and keyboard, turned into game actions.
- `game/src/main.js` — boot and animation loop.
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes
  `/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game running in a browser.

All art is drawn in code on a canvas; there are no borrowed images, sounds
or names. Wren Alder, Pip, Marrow Bay and the Tideglass Lamp are invented
for this game.
