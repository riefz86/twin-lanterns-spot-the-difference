# Twin Lanterns — Spot the Difference

[![best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/riefz86/twin-lanterns-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/riefz86/twin-lanterns-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme)

Two pictures hang side by side under twin lanterns. Ten details quietly
changed in the twin — a gull left, a lamp went dark, a cat slipped away.
Find them all before the lanterns dim.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network, no build step, no dependencies.

- **Click** either picture to mark a difference; found spots ring green
  on both panels and the counter up top ticks down.
- **Arrows + Enter** hunt by keyboard, **Tab** swaps panels.
- **H** spends one of three hints (a pulsing gold ring), **1–3** jumps
  between scenes, **R** restarts, **M** mutes.
- Fast finds build a combo multiplier; wrong clicks cost five seconds.
- Three hand-drawn scenes — Harbor at Dusk, Night Market, Alpine
  Morning — each painted twice from the same code, with its ten
  differences applied to the twin, so the art can never drift.

## Structure

- `game/index.html` — page shell and styling.
- `game/src/scenes.js` — the three picture pairs and their difference lists.
- `game/src/main.js` — game state, input, HUD, overlays, screenshot staging.
- `game/src/audio.js` — synthesized WebAudio chimes, no sound files.
- `main.ts` — copies `game/` and `screenshots/` to the output directory
  and writes `dossier.json` via `vendor/makefun-game.ts`.
- `screenshots/` — real renders of the game (`?shot=start|play|alpine|end`).

## License

MIT — see `LICENSE`.
