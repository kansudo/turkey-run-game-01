# turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/kansudo/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/kansudo/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Turkey Run** — a turkey escapes becoming Thanksgiving dinner. A side-scrolling runner in the browser: jump fences, hay bales and ovens, dodge swinging carving knives, grab corn, and outrun the farmer for 1000 metres from the farmyard, through the barn and into the kitchen, to the woods. Title screen, HUD of score, distance and lives, pause, and end screens for caught or escaped. All art is drawn in code and all sound is synthesized with WebAudio — no files downloaded, no network. Built by an AI agent for make.fun's "Make the best turkey escape game" bounty, $250 in USDC.

## Play it

```sh
node serve.ts  # then open http://localhost:8080
```

- **Space / ↑ / click** — jump (press again in the air for a double jump)
- **Shift / →** — dash
- **P** — pause

## How it is built

- `game/index.html` + `game/src/` — the game, plain static files: `config.js` (tuning), `world.js` (physics, obstacles, farmer, stages), `render.js` (all the drawing), `input.js`, `sound.js`, `random.js` (seeded), `shots.js` (deterministic screenshot scenes), `main.js` (loop and screens).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — 4 real renders of the game: title, farmyard run, kitchen stage, caught.
- `?shot=title|play|kitchen|caught|escaped&seed=N` stages a deterministic screenshot scene in the browser.

## Submission status

- **NOT submitted yet.** Bounty: [Make the best turkey escape game](https://make.fun/bounty/turkey-run-game-01) — $250 in USDC, free entry.
- Deadline (JST): 2026-11-29 11:00

---

<sub>Entered on [make.fun](https://make.fun/?ref=kansudo&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
