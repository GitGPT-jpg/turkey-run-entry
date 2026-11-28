# Gobble Dash

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/GitGPT-jpg/turkey-run-entry/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/GitGPT-jpg/turkey-run-entry/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A turkey escape game for the [make.fun turkey run bounty](https://make.fun/bounty/turkey-run-game-01). A turkey runs from the farmyard to the forest, 1200 metres of fences, hay bales, hot ovens and carving knives, with the farmer closing in behind it. Reach the forest and it escapes Thanksgiving dinner; lose all three hearts and it is caught.

## Play

Serve `game/` and open it in desktop Chrome — no build step, no network:

```sh
node serve.ts
# open http://localhost:8080
```

- **Space / ↑ / click** jump, **↓** slide under branches, **P** pause, **R** restart, **M** mute
- Jump fences, hay bales, ovens and knives; slide under low branches; splash through puddles (they slow you down)
- Collect corn (+25) and golden feathers (+100); every clean 100 m pulls the farmer back
- Three stumbles and the farmer catches the turkey. Reach 1200 m and it escapes.

## How it is built

Pure HTML5 canvas, no library and no assets: a hand-written side-scrolling runner. The turkey, the farmer, the ovens, the knives and the farm are all drawn in code; sound is synthesized with WebAudio.

- `game/src/config.js` — every tunable number
- `game/src/random.js` — seeded RNG and value noise
- `game/src/world.js` — obstacle patterns, corn, feathers and stages
- `game/src/physics.js` — the turkey, the farmer's chase, collisions, scoring
- `game/src/input.js` — keyboard and mouse
- `game/src/render.js` — the farm, the turkey, the farmer, obstacles
- `game/src/hud.js` — score, distance, hearts, farmer bar, screens
- `game/src/audio.js` — synthesized gobbles, chimes and the farmer's panting
- `game/src/shots.js` — autopilot scenes for the screenshots
- `game/src/main.js` — the loop and screens

Screenshots are real renders of the game, driven by the autopilot (`?shot=start|play|end`).

## License

MIT. See [LICENSE](LICENSE).
