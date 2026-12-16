# SECOND CABINET — he swore both cabinets match, you accuse every swapped curio before the bell

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/khyogs13-crypto/mf-spot-diff-1216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/khyogs13-crypto/mf-spot-diff-1216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

A spot-the-difference game set in a museum of curiosities. Two display cabinets stand side by side — the cabinet as catalogued, and the cabinet this morning. The curator swears they match. He is lying: curios have been repainted, resized, vanished, appeared, nudged and detail-flipped. Accuse every swapped curio before the opening bell, or spend your 3 keeper hints and let the lie open the museum.

Entered in the make.fun bounty [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

## What's inside (counted from the code)

- **36 campaign puzzles** — 6 cabinets (Tidepool, Night Market, Greenhouse, Toy Shelf, Bakery Window, Observatory) × 6 difficulty tiers each, with star ratings and unlock progression saved locally.
- **24 curio kinds** drawn as original vector art (star, moon, key, bottle, flower, fish, shell, lantern, rocket, cupcake, hat, boot, clock, gem, leaf, mushroom, bell, kite, anchor, balloon, crown, umbrella, teapot, telescope), each carrying a small detail that can flip sides.
- **6 kinds of lie** — repainted (≥3 palette steps), resized (+30% / −28%), vanished, appeared from nowhere, nudged ~1/6 slot inward, detail flipped. Easy kinds first, hard kinds (nudge, flipped detail) only in later tiers.
- **6,912 slot combinations** (6 cabinets × 24 curios × 8 palette colours × 6 lie kinds), plus an **endless seeded mode**: every seed builds a fresh replayable cabinet.
- **By-construction answer key**: curios sit on a slot grid ~3/4 filled, picture A is copied exactly to picture B, each lie touches a different slot, and the lie list is stored with the scene — the key cannot disagree with the pictures.
- Bell timer (75–110s by tier), wrong-click −5s, combo scoring, 3 keeper hints per puzzle (−150 each), found rings with check badges on **both** cabinets, a remaining-lies counter with pips, particle bursts, pitch-jittered WebAudio chimes (M to mute), full keyboard play (arrows + Enter, Tab switches cabinet, H hint, R restart, Esc menu), screen-reader status announcements, `prefers-reduced-motion` respected, and state never encoded by colour alone.
- Runs fully offline from its own files: no network requests, no libraries, no assets.

## Measured test results

- Construction audit in headless Chromium (`?test=1`): **536 puzzles** (all 36 campaign + 500 endless seeds) checked slot-by-slot against their answer keys — **0 mismatches**, no duplicate lie slots.
- Flow audit in the same run: find, wrong click (−5s, mistake counted), hint (3→2, target ringed) and puzzle completion all pass.
- Play-tested in headless Chromium at 1280×720: menu, mid-puzzle, hardest puzzle (36/36, 8 lies) and completion card render with **zero console errors**; the 4 screenshots in `screenshots/` are real renders of those states (cover first: 3 lies accused, 4 still hiding, counter visible).

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand-in (copies `game/` + `screenshots/` to `/output` and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Requires Node 22+. The game itself is plain HTML/canvas/ES modules under `game/`.

## Limits

- Desktop browser with keyboard and mouse (touch taps work too); the canvas letterboxes to the window.
- Progress (unlocks, stars) is stored in `localStorage` only — no accounts, no server.

---

<sub>Entered on [make.fun](https://make.fun/?ref=kn9de2q1&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
