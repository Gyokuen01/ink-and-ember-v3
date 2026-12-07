# INK & EMBER — Wren's Midnight Errand

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Gyokuen01/ink-and-ember-v3/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Gyokuen01/ink-and-ember-v3/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

An original point & click adventure for [make.fun](https://make.fun/c/best-point-and-click-game-20261206-2000): Wren, ink merchant of Candlewick Lane, has lost the First Star ink — the ink that writes the town's wishes. Across 3 painted scenes (the Ink Shop, a rainy Candlewick Lane, the Star Loft), 17 hotspots, and a 6-step puzzle chain told by the story itself, she must trade, sneak, and wake the sky to bring it home.

**3 scenes · 17 hotspots · a crow who remembers · a 6-step puzzle · 5-item satchel**

## A perfect run in 30 seconds

1. **Shiny-for-key** — ask Quill the crow where the ink went, find the Silver Button glinting in the gutter, and trade it for the Brass Key under his wing.
2. **Wake the star-path** — open the drawer for the Star Chart, feed Miso the cat her Copper Fish so she leaves the stairs, then aim the telescope by the chart until the stars answer.
3. **Aim by the chart** — with the sky awake, the Star Chest remembers how to open, and the First Star comes home.

Wrong pairings always answer: every item used on the wrong hotspot nudges you toward the right one ("he wants something that glints", "the chest opens when the sky is right") — the puzzle is solved from the story, never by combining everything with everything.

## How to play

Click a hotspot to walk there and use it. Click an item in your satchel, then a hotspot, to use the item there. Quill the crow remembers every trade; Miso the cat guards the stairs until she is fed.

- Mouse: click hotspots and items · Keyboard: Tab cycles hotspots, Enter uses the highlighted one, 1–5 picks an item, H shows hotspot labels, M mutes, Esc closes help
- Win state: the First Star rises from the chest, with your moves, time, and all six objectives complete — click anywhere to play again

## Run it

```bash
# open game/index.html in a desktop browser, or serve it:
python3 -m http.server 8000   # then http://localhost:8000/game/
```

No build step, no network requests, no external assets: every scene, character, and sound is drawn and synthesized in code (vanilla JS + canvas + WebAudio). Screenshots are real renders of the game (`?shot=1|2|3` stages each one deterministically); `?selftest=1` plays the full chain through the real handlers and reports PASS/FAIL in the page title.

## Files

- `game/index.html` + `game/src/` — the game: `config.js` (world data), `state.js` (rules & interactions), `render.js` (all painting), `input.js` (mouse, keyboard, walk-to-use), `audio.js` (synthesized sound), `shots.js` (screenshot scenes), `selftest.js` (deterministic playthrough), `main.js` (boot & loop)
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes `dossier.json`)
- `screenshots/` — 1-shop.jpg (cover), 2-lane.jpg, 3-loft.jpg
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## License

MIT — see [LICENSE](LICENSE).
