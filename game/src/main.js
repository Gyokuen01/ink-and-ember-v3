// INK & EMBER — the boot and the game loop.
// One animation frame: advance the clock, walk Wren, print the dialogue one
// letter at a time, and paint. ?shot=1|2|3 freezes a screenshot moment;
// ?selftest=1 runs the deterministic playthrough instead of playing.

import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { createGameState } from './state.js';
import { drawGame } from './render.js';
import { attachInput, updateWalking } from './input.js';
import { playPickup, playTick, playWin, setMuted } from './audio.js';
import { stageShot } from './shots.js';
import { reportSelfTest } from './selftest.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const params = new URLSearchParams(window.location.search);
const state = createGameState();
const shot = params.get('shot');
const frozenTime = shot ? 1200 : null;
let lastTime = performance.now();
let lastShown = 0;
let lastWon = false;
let lastInventorySize = state.inventory.length;

if (params.get('selftest') === '1') {
  reportSelfTest();
} else {
  if (shot) stageShot(shot, state);
  attachInput(canvas, state, {
    onRestart: () => {
      lastWon = false;
      lastInventorySize = state.inventory.length;
    },
  });
  setMuted(state.muted);
  requestAnimationFrame(frame);
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const timeMs = frozenTime ?? now;

  if (!shot && !state.flags.won) {
    state.elapsed += dt;
  }
  updateWalking(state, dt);

  // Typewriter: reveal the live dialogue line a few letters per frame.
  const live = state.dialogQueue[0];
  if (live && state.dialog.shown < live.text.length) {
    state.dialog.shown = Math.min(live.text.length, state.dialog.shown + 2);
    if (state.dialog.shown > lastShown && state.dialog.shown % 3 === 0) playTick();
  }
  lastShown = state.dialog.shown;

  if (state.inventory.length > lastInventorySize) playPickup();
  lastInventorySize = state.inventory.length;

  if (state.flags.won && !lastWon) playWin();
  lastWon = state.flags.won;

  drawGame(ctx, state, timeMs);
  requestAnimationFrame(frame);
}
