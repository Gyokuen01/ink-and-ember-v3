// INK & EMBER — mouse and keyboard input.
// Clicking a hotspot walks Wren there first and uses it on arrival, so the
// answer always comes at once and the walk is the pacing, never a wait.
// Hovering a hotspot changes the cursor to say what answers back.

import { CANVAS_HEIGHT, CANVAS_WIDTH, HOTSPOTS, WALK_SPEED } from './config.js';
import { advanceDialog, dialogBusy, interactWithHotspot, restartGame } from './state.js';
import { playClick, playThunk, setMuted } from './audio.js';

export const CURSORS = {
  talk: 'pointer',
  take: 'grab',
  use: 'crosshair',
  exit: 'pointer',
  look: 'help',
};

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

function hotspotAt(state, x, y) {
  for (const hotspot of HOTSPOTS[state.scene]) {
    if (x >= hotspot.x && x <= hotspot.x + hotspot.w && y >= hotspot.y && y <= hotspot.y + hotspot.h) {
      return hotspot;
    }
  }
  return null;
}

function inventorySlotAt(x, y) {
  if (y < 632 || y > 688) return -1;
  const startX = 110;
  for (let i = 0; i < 5; i += 1) {
    const slotX = startX + i * 68;
    if (x >= slotX && x <= slotX + 56) return i;
  }
  return -1;
}

/** Walk Wren toward the hotspot, then run the interaction on arrival. */
export function queueInteraction(state, hotspotId, instant = false) {
  const hotspot = HOTSPOTS[state.scene].find((h) => h.id === hotspotId);
  if (!hotspot) return false;
  const targetX = Math.min(1220, Math.max(60, hotspot.x + hotspot.w / 2));
  if (instant || Math.abs(state.wren.x - targetX) < 8) {
    state.wren.x = targetX;
    state.wren.walking = false;
    state.wren.targetX = null;
    return runInteraction(state, hotspotId);
  }
  state.wren.targetX = targetX;
  state.wren.facing = targetX > state.wren.x ? 1 : -1;
  state.wren.walking = true;
  state.pendingAction = hotspotId;
  playClick();
  return true;
}

function runInteraction(state, hotspotId) {
  const wasWon = state.flags.won;
  const ok = interactWithHotspot(state, hotspotId);
  if (!ok) playThunk();
  else if (!wasWon && state.flags.won) {
    // The win sound is played by main.js, which owns the audio timing.
  }
  return ok;
}

export function updateWalking(state, dtSeconds) {
  if (!state.wren.walking || state.wren.targetX === null) return;
  const dx = state.wren.targetX - state.wren.x;
  const step = WALK_SPEED * dtSeconds;
  if (Math.abs(dx) <= step) {
    state.wren.x = state.wren.targetX;
    state.wren.walking = false;
    state.wren.targetX = null;
    const pending = state.pendingAction;
    state.pendingAction = null;
    if (pending) runInteraction(state, pending);
    return;
  }
  state.wren.x += Math.sign(dx) * step;
  state.wren.facing = Math.sign(dx);
}

export function attachInput(canvas, state, hooks) {
  canvas.addEventListener('mousemove', (event) => {
    const point = canvasPoint(canvas, event);
    const hotspot = hotspotAt(state, point.x, point.y);
    state.hovered = hotspot ? hotspot.id : null;
    if (point.y >= 624 && point.y <= 700 && inventorySlotAt(point.x, point.y) >= 0) {
      canvas.style.cursor = 'pointer';
      return;
    }
    canvas.style.cursor = hotspot ? CURSORS[hotspot.kind] ?? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (event) => {
    const point = canvasPoint(canvas, event);
    if (state.flags.won) {
      restartGame(state);
      hooks.onRestart?.();
      return;
    }
    if (state.showHelp) {
      state.showHelp = false;
      return;
    }
    if (dialogBusy(state)) {
      advanceDialog(state);
      return;
    }
    if (point.y >= 704) {
      advanceDialog(state);
      return;
    }
    const slot = inventorySlotAt(point.x, point.y);
    if (slot >= 0) {
      const itemId = state.inventory[slot];
      if (itemId) {
        state.selected = state.selected === itemId ? null : itemId;
        playClick();
      }
      return;
    }
    const hotspot = hotspotAt(state, point.x, point.y);
    if (hotspot) {
      state.tabIndex = HOTSPOTS[state.scene].indexOf(hotspot);
      queueInteraction(state, hotspot.id);
      return;
    }
    // Clicking empty floor walks Wren there, with nothing to use.
    state.wren.targetX = Math.min(1220, Math.max(60, point.x));
    state.wren.facing = state.wren.targetX > state.wren.x ? 1 : -1;
    state.wren.walking = true;
    state.pendingAction = null;
    playClick();
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      state.showHelp = false;
      state.selected = null;
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      state.muted = !state.muted;
      setMuted(state.muted);
      return;
    }
    if (event.key === 'h' || event.key === 'H') {
      state.showLabels = !state.showLabels;
      return;
    }
    if (event.key >= '1' && event.key <= '5') {
      const index = Number(event.key) - 1;
      const itemId = state.inventory[index];
      if (itemId) {
        state.selected = state.selected === itemId ? null : itemId;
        playClick();
      }
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      const spots = HOTSPOTS[state.scene];
      state.tabIndex = (state.tabIndex + 1) % spots.length;
      state.hovered = spots[state.tabIndex].id;
      return;
    }
    if (event.key === 'Enter') {
      if (state.flags.won) {
        restartGame(state);
        hooks.onRestart?.();
        return;
      }
      if (state.tabIndex >= 0) {
        queueInteraction(state, HOTSPOTS[state.scene][state.tabIndex].id);
      } else if (state.dialogQueue.length > 0) {
        advanceDialog(state);
      }
    }
  });
}
