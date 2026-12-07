// INK & EMBER — the game state and the interaction engine.
// One pure-ish core: createGameState() builds a fresh game, interactWithHotspot()
// runs one player action (walk target + effect), and the renderer/input layers
// only read what this module decides. The self-test drives this module directly.

import {
  EXITS,
  HOTSPOTS,
  ITEMS,
  LINES,
  OBJECTIVES,
  WIN_EPILOGUE,
  WIN_LINE,
  WIN_TITLE,
  WREN_CAT_WITH_FISH,
  WRONG_HINTS,
} from './config.js';

export function createGameState() {
  return {
    scene: 'shop',
    wren: { x: 560, y: 578, facing: 1, walking: false, targetX: null },
    inventory: ['moonInk'],
    selected: null,
    flags: {
      talkedCrow: false,
      hasShiny: false,
      tradedCrow: false,
      drawerOpen: false,
      misoFed: false,
      starPathAwake: false,
      won: false,
    },
    objectivesDone: [false, false, false, false, false, false],
    dialog: { speaker: 'Wren', text: LINES.wren.intro, shown: 0 },
    dialogQueue: [],
    moves: 0,
    elapsed: 0,
    started: false,
    muted: false,
    showLabels: false,
    showHelp: false,
    hovered: null,
    tabIndex: -1,
    pendingAction: null,
    toast: null,
  };
}

export function currentObjective(state) {
  const index = state.objectivesDone.findIndex((done) => !done);
  return index === -1 ? null : { index, text: OBJECTIVES[index] };
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function giveItem(state, itemId) {
  if (!hasItem(state, itemId)) state.inventory.push(itemId);
}

export function takeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selected === itemId) state.selected = null;
}

export function completeObjective(state, index) {
  if (index >= 0 && index < state.objectivesDone.length) state.objectivesDone[index] = true;
}

export function say(state, speaker, text) {
  state.dialogQueue.push({ speaker, text });
  if (state.dialogQueue.length === 1) {
    state.dialog = { speaker, text, shown: 0 };
  }
}

export function advanceDialog(state) {
  if (state.dialogQueue.length === 0) return false;
  const current = state.dialogQueue[0];
  if (state.dialog.shown < current.text.length) {
    state.dialog.shown = current.text.length;
    return true;
  }
  state.dialogQueue.shift();
  if (state.dialogQueue.length > 0) {
    const next = state.dialogQueue[0];
    state.dialog = { speaker: next.speaker, text: next.text, shown: 0 };
  }
  return true;
}

export function dialogBusy(state) {
  return state.dialogQueue.length > 0 && state.dialog.shown < state.dialog.text.length;
}

function wrongHint(state, itemId, hotspotId) {
  const hint = WRONG_HINTS[`${itemId}:${hotspotId}`];
  if (hint) {
    say(state, 'Wren', hint);
    return true;
  }
  say(state, 'Wren', `The ${ITEMS[itemId].name} does nothing here.`);
  return true;
}

/** The one action a click (or a keypress, or the self-test) performs. */
export function interactWithHotspot(state, hotspotId) {
  const hotspot = HOTSPOTS[state.scene].find((h) => h.id === hotspotId);
  if (!hotspot || state.flags.won) return false;
  if (!state.started) {
    state.started = true;
  }
  state.moves += 1;
  const itemId = state.selected;
  state.selected = null;

  switch (hotspotId) {
    case 'quill':
      return talkToCrow(state, itemId);
    case 'miso':
      return talkToCat(state, itemId);
    case 'drawer':
      return openDrawer(state, itemId);
    case 'telescope':
      return aimTelescope(state, itemId);
    case 'chest':
      return openChest(state, itemId);
    case 'gutter':
      return searchGutter(state);
    case 'fishbarrel':
      return searchBarrel(state);
    case 'stairs':
      return climbStairs(state);
    case 'door':
      return walkThroughExit(state, hotspotId);
    default:
      return examineHotspot(state, hotspotId);
  }
}

function talkToCrow(state, itemId) {
  if (itemId === 'silverButton') {
    takeItem(state, 'silverButton');
    giveItem(state, 'brassKey');
    state.flags.tradedCrow = true;
    completeObjective(state, 2);
    say(state, 'Quill', 'A TRADE! A fair trade! The key is yours, Wren — it was warm under my wing.');
    say(state, 'Wren', 'A brass key. And Quill is already polishing the button like a tiny mirror.');
    return true;
  }
  if (itemId) return wrongHint(state, itemId, 'quill');
  if (!state.flags.talkedCrow) {
    state.flags.talkedCrow = true;
    completeObjective(state, 0);
    say(state, 'Quill', LINES.crow.first);
    return true;
  }
  if (hasItem(state, 'silverButton')) {
    say(state, 'Quill', LINES.crow.shiny);
    return true;
  }
  if (state.flags.tradedCrow && !state.flags.drawerOpen) {
    say(state, 'Quill', LINES.crow.afterKey);
    return true;
  }
  if (state.flags.drawerOpen && !state.flags.starPathAwake) {
    say(state, 'Quill', LINES.crow.afterDrawer);
    return true;
  }
  if (state.flags.drawerOpen && state.flags.starPathAwake) {
    say(state, 'Quill', LINES.crow.aboutSky);
    return true;
  }
  say(state, 'Quill', LINES.crow.idle);
  return true;
}

function talkToCat(state, itemId) {
  if (itemId === 'copperFish') {
    takeItem(state, 'copperFish');
    state.flags.misoFed = true;
    say(state, 'Miso', LINES.cat.afterFish);
    return true;
  }
  if (itemId) return wrongHint(state, itemId, 'miso');
  if (hasItem(state, 'copperFish')) {
    say(state, 'Wren', WREN_CAT_WITH_FISH);
    say(state, 'Miso', LINES.cat.withFish);
    return true;
  }
  if (state.flags.misoFed) {
    say(state, 'Miso', LINES.cat.fed);
    return true;
  }
  say(state, 'Miso', LINES.cat.first);
  return true;
}

function openDrawer(state, itemId) {
  if (state.flags.drawerOpen) {
    say(state, 'Wren', LINES.wren.drawerEmpty);
    return true;
  }
  if (itemId === 'brassKey') {
    takeItem(state, 'brassKey');
    state.flags.drawerOpen = true;
    giveItem(state, 'starChart');
    completeObjective(state, 3);
    say(state, 'Wren', 'The key turns like it was made for this drawer. Inside: a Star Chart, folded small and warm.');
    return true;
  }
  if (itemId) return wrongHint(state, itemId, 'drawer');
  say(state, 'Wren', LINES.wren.drawerLocked);
  return true;
}

function aimTelescope(state, itemId) {
  if (state.flags.starPathAwake) {
    say(state, 'Wren', 'The star-path burns bright across the sky. Every star in its place, like ink on a page.');
    return true;
  }
  if (itemId === 'starChart') {
    state.flags.starPathAwake = true;
    completeObjective(state, 4);
    say(state, 'Wren', 'The chart unfolds itself. The telescope swings — and one by one, the stars wake and answer.');
    return true;
  }
  if (itemId) return wrongHint(state, itemId, 'telescope');
  say(state, 'Wren', LINES.wren.telescopeDark);
  return true;
}

function openChest(state, itemId) {
  if (state.flags.won) return true;
  if (itemId) return wrongHint(state, itemId, 'chest');
  if (!state.flags.starPathAwake) {
    say(state, 'Wren', LINES.wren.chestLocked);
    return true;
  }
  state.flags.won = true;
  completeObjective(state, 5);
  say(state, 'Wren', WIN_LINE);
  return true;
}

function searchGutter(state) {
  if (!state.flags.hasShiny) {
    state.flags.hasShiny = true;
    giveItem(state, 'silverButton');
    completeObjective(state, 1);
    say(state, 'Wren', 'Something glints in the grate — a Silver Button, bright as a coin. Quill will love this.');
    return true;
  }
  say(state, 'Wren', LINES.wren.gutterEmpty);
  return true;
}

function searchBarrel(state) {
  if (!hasItem(state, 'copperFish') && !state.flags.misoFed) {
    giveItem(state, 'copperFish');
    say(state, 'Wren', 'A Copper Fish, still cold from the morning market. Miso will love this more.');
    return true;
  }
  say(state, 'Wren', LINES.wren.barrelEmpty);
  return true;
}

function climbStairs(state) {
  if (!state.flags.misoFed) {
    say(state, 'Wren', LINES.wren.stairsBlocked);
    return true;
  }
  return walkThroughExit(state, 'stairs');
}

function walkThroughExit(state, hotspotId) {
  const target = EXITS[hotspotId];
  if (!target) return false;
  state.scene = target;
  state.wren.x = target === 'lane' ? 120 : target === 'loft' ? 860 : 560;
  state.wren.targetX = null;
  state.wren.walking = false;
  state.hovered = null;
  state.tabIndex = -1;
  return true;
}

function examineHotspot(state, hotspotId) {
  const line = LINES.wren[hotspotId];
  if (line) {
    say(state, 'Wren', line);
    return true;
  }
  say(state, 'Wren', 'Nothing more to see here.');
  return true;
}

/** Restart after winning (or from the win screen's click). */
export function restartGame(state) {
  const fresh = createGameState();
  fresh.muted = state.muted;
  Object.assign(state, fresh);
}

export function winTitle() {
  return WIN_TITLE;
}

export function winEpilogue() {
  return WIN_EPILOGUE;
}
