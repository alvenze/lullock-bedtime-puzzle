# Lullock: the bedtime puzzle that dims you to sleep

[![Lullock](https://img.shields.io/badge/game-Lullock-indigo)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![No score, no timer](https://img.shields.io/badge/play-no%20score%2C%20no%20timer-8e9bb8)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Offline](https://img.shields.io/badge/runs-offline-5b7a6b)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A complete, original, playable web app built for the make.fun bounty
[Lullock: the bedtime puzzle that dims you to sleep](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95).
One slow session, no score, no timer, no fail state, no fast action.

## What it is

A moon dial hangs in a quiet night sky. Three small clusters of dim stars
rest on its ring: the Hare, the Lantern, and the Small Boat. Drag the ring,
or nudge it with the arrow keys, and turn each cluster gently until its stars
settle into the faint constellation drawn in the sky.

Every cluster that settles dims the scene one step and quiets the ambient
sound one step. After the third cluster settles, a short breathing cue
closes the session: breathe in for four seconds, out for six, three slow
cycles, then good night. Nothing rushes, flashes, or startles. The whole
point is to switch off.

## How to play

- **Drag** the ring with the mouse, or use **← →** (or **A / D**) to turn it
  slowly. **Space** or a click begins; **P** pauses.
- Turn a cluster until its stars line up with the faint guide in the sky.
  When they match, the cluster settles with a soft chime and the room gets
  a little darker and a little quieter.
- Settle all three clusters and follow the breathing circle until it fades.
- There is nothing to win and nothing to lose. Play again whenever you like.

## How to run

No install, no network. Serve `game/` with any static server and open
`index.html` in desktop Chrome:

```sh
node serve.ts
# open http://localhost:8080
```

All sound is generated in the browser with WebAudio (a low ambient drone
and a soft chime). No audio files, no fonts, no images, no network requests.

## Files

- `game/index.html` — the page, canvas only.
- `game/src/config.js` — every tuning number and colour.
- `game/src/random.js` — the seeded random generator.
- `game/src/stars.js` — the three constellations and their guide shapes.
- `game/src/world.js` — the session state: turning, settling, dimming.
- `game/src/audio.js` — the WebAudio drone and chime, generated, no files.
- `game/src/input.js` — drag and keyboard input, gentle by design.
- `game/src/render.js` — drawing only: sky, moon dial, stars, breathing cue.
- `game/src/shots.js` — the four screenshot scenes, staged from real play.
- `game/src/main.js` — boot and the one slow loop.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — four real renders of the game: bright start, one cluster
  settled, all three settled and dim, and the closing breathing cue.

## Limits

- Desktop Chrome, keyboard and mouse. Touch drag works where the browser
  sends pointer events, but the bounty targets desktop Chrome.
- Sound starts only after your first click or key press (browsers require
  a gesture before audio). The game plays silently until then, by design.
- The session is one fixed set of three constellations; the starting turn
  of the dial is shuffled each visit so no two nights open alike.
