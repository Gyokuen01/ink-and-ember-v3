// INK & EMBER — the three screenshot scenes behind ?shot=1|2|3.
// Each one sets a real game state (never a mock render): the same code the
// player sees, frozen at a moment worth showing. Shot 1 is the cover: the
// shop, Wren, Quill, a live dialogue line, and the Silver Button held.

import { LINES, WIN_LINE } from './config.js';
import { completeObjective, giveItem, say } from './state.js';

function finishDialog(state) {
  if (state.dialogQueue.length > 0) {
    state.dialog.shown = state.dialog.text.length;
  }
}

/** Stage screenshot `name` (1, 2 or 3) on a fresh state and freeze its clock. */
export function stageShot(name, state) {
  state.showLabels = true;
  state.dialogQueue = [];
  if (name === '2') return stageLane(state);
  if (name === '3') return stageWin(state);
  return stageShop(state);
}

function stageShop(state) {
  state.scene = 'shop';
  state.wren.x = 300;
  state.wren.facing = 1;
  state.flags.talkedCrow = true;
  completeObjective(state, 0);
  giveItem(state, 'silverButton');
  state.selected = 'silverButton';
  state.moves = 3;
  state.elapsed = 42;
  say(state, 'Quill', LINES.crow.first);
  finishDialog(state);
  return state;
}

function stageLane(state) {
  state.scene = 'lane';
  state.wren.x = 520;
  state.wren.facing = 1;
  state.flags.talkedCrow = true;
  state.flags.hasShiny = true;
  completeObjective(state, 0);
  completeObjective(state, 1);
  giveItem(state, 'silverButton');
  giveItem(state, 'copperFish');
  state.selected = 'copperFish';
  state.moves = 7;
  state.elapsed = 96;
  say(state, 'Miso', LINES.cat.first);
  finishDialog(state);
  return state;
}

function stageWin(state) {
  state.scene = 'loft';
  state.wren.x = 480;
  state.wren.facing = 1;
  state.flags.talkedCrow = true;
  state.flags.hasShiny = true;
  state.flags.tradedCrow = true;
  state.flags.drawerOpen = true;
  state.flags.misoFed = true;
  state.flags.starPathAwake = true;
  state.flags.won = true;
  for (let i = 0; i < 6; i += 1) completeObjective(state, i);
  giveItem(state, 'starChart');
  state.moves = 12;
  state.elapsed = 214;
  say(state, 'Wren', WIN_LINE);
  finishDialog(state);
  return state;
}
