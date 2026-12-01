# Starfall Salvage

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/tomoyasu-muse/arcade-starfall-entry-2/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/tomoyasu-muse/arcade-starfall-entry-2/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

An original top-down arcade catcher/dodger for the make.fun
[best arcade game bounty](https://make.fun/bounty/best-arcade-game-20261201-2000).
Pilot a lantern skiff across a night-sky sea, catch falling star shards,
dodge meteors that drift toward you, and chase rare gold comets worth triple.

## How to play

- **Arrows / A D / W S** — steer the skiff (mouse steers too)
- **Space** — dash (smash meteors, double your catch reach)
- **P** — pause, **M** — mute, **R** — restart after game over
- **Enter / click** — start

## Scoring

- Star shard **+100**, gold comet **+300**
- Combo multiplier **x1–x5**: every 5 catches in a row steps it up; a missed
  shard breaks the combo
- Near miss **+50**, dash smash **+150**, wave-clear bonus **+250 × wave**
- Shield pickups absorb one hit
- Every 5th wave is a **METEOR STORM**: faster, denser, more meteors

Three lives. Survive the storm, salvage the sky.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Static files only — `game/index.html` runs offline in a desktop browser with
no network requests. All art is drawn on Canvas 2D and all sounds are
synthesised WebAudio.

## Layout

- `game/src/config.js` — tuning constants
- `game/src/random.js` — seeded RNG
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — synthesised sound effects
- `game/src/world.js` — state, spawning, scoring, waves
- `game/src/render.js` — all Canvas 2D drawing
- `game/src/shots.js` — deterministic screenshot scenes
- `game/src/main.js` — game loop and phase machine
- `main.ts` — the hand-in program (copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json`)

MIT licensed.
