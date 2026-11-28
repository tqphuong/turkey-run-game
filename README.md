# turkey-run-game

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/tqphuong/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/tqphuong/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Turkey Run — The Great Thanksgiving Escape.** You are the turkey, and the farmer is coming with his carving fork. Run 1,200 metres from the farmyard through the barnyard into the kitchen and out the other side: jump fences, hay bales, pumpkins and flaming ovens, duck under swinging carving knives, grab corn and pumpkin pie, and hide behind hay bales and barrels to shake the farmer off. He runs faster every stage, surges when you stumble, searches when you hide and lunges when he spots you. Three stumbles — or his fork — and you are Thanksgiving dinner.

The game is plain static files under `game/` (no build step, no network), drawn and sounded entirely in code: canvas art in an autumn palette and a WebAudio synth for the gobbles, chimes and music. `main.ts` hands it in: it copies `game/` and `screenshots/` to the output and writes the dossier the judge reads.

## Run it

```sh
node serve.ts
```

then open http://localhost:8080 — SPACE jumps, ↓ ducks, H hides behind hay bales and barrels.

---

<sub>Entered on [make.fun](https://make.fun/?ref=3ccwy03x&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
