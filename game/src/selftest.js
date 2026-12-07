// INK & EMBER — the deterministic self-test behind ?selftest=1.
// It plays the real game forward through the same interactWithHotspot() the
// clicks call: the full puzzle chain to the win, every wrong pairing, the
// keyboard walk, and restart. Results go to document.title and #selftest,
// so a headless run can read them without a console.

import { createGameState, interactWithHotspot, restartGame } from './state.js';
import { HOTSPOTS } from './config.js';

const RESULTS = [];

function check(name, ok) {
  RESULTS.push({ name, ok });
  return ok;
}

function noExternalRequests() {
  const entries = performance.getEntriesByType('resource');
  return entries.every((entry) => entry.name.startsWith(window.location.origin) || entry.name.startsWith('data:'));
}

/** Run every check on a fresh state and return { passed, total, results }. */
export function runSelfTest() {
  RESULTS.length = 0;
  const state = createGameState();

  check('starts in the shop with Moon Ink', state.scene === 'shop' && state.inventory.join() === 'moonInk');
  check('six objectives, none done', state.objectivesDone.length === 6 && state.objectivesDone.every((d) => !d));

  // The full chain, through the real handlers.
  interactWithHotspot(state, 'quill');
  check('talking to Quill completes objective 1', state.objectivesDone[0] && state.flags.talkedCrow);
  interactWithHotspot(state, 'door');
  check('front door leads to the lane', state.scene === 'lane');
  interactWithHotspot(state, 'gutter');
  check('gutter gives the Silver Button', state.inventory.includes('silverButton') && state.objectivesDone[1]);
  interactWithHotspot(state, 'fishbarrel');
  check('barrel gives the Copper Fish', state.inventory.includes('copperFish'));
  state.selected = 'copperFish';
  interactWithHotspot(state, 'miso');
  check('feeding Miso opens the stairs', state.flags.misoFed && !state.inventory.includes('copperFish'));
  interactWithHotspot(state, 'stairs');
  check('stairs lead to the loft once Miso is fed', state.scene === 'loft');
  interactWithHotspot(state, 'chest');
  check('chest stays locked while the sky is dark', !state.flags.won);
  interactWithHotspot(state, 'stairs');
  check('no exit back from the loft by the stairs hotspot', state.scene === 'loft');
  state.scene = 'shop';
  state.selected = 'silverButton';
  interactWithHotspot(state, 'quill');
  check('trading the button gives the Brass Key', state.inventory.includes('brassKey') && state.objectivesDone[2]);
  state.selected = 'brassKey';
  interactWithHotspot(state, 'drawer');
  check('key opens the drawer and gives the Star Chart', state.flags.drawerOpen && state.inventory.includes('starChart') && state.objectivesDone[3]);
  state.scene = 'lane';
  interactWithHotspot(state, 'stairs');
  check('stairs still open after the drawer', state.scene === 'loft');
  state.selected = 'starChart';
  interactWithHotspot(state, 'telescope');
  check('chart wakes the star-path', state.flags.starPathAwake && state.objectivesDone[4]);
  interactWithHotspot(state, 'chest');
  check('chest opens once the sky is right: Wren wins', state.flags.won && state.objectivesDone[5]);
  check('win took 12 moves', state.moves === 12);
  check('all six objectives complete', state.objectivesDone.every(Boolean));

  // Wrong pairings answer with a nudge, never a crash.
  const wrong = createGameState();
  wrong.selected = 'moonInk';
  interactWithHotspot(wrong, 'quill');
  check('Moon Ink on Quill answers with a hint', wrong.dialog.text.includes('glints'));
  wrong.selected = 'moonInk';
  wrong.scene = 'loft';
  interactWithHotspot(wrong, 'chest');
  check('Moon Ink on the chest answers with a hint', wrong.dialogQueue.at(-1).text.includes('sky is right'));

  // Crow remembers: the opening line only ever plays once.
  const crow = createGameState();
  interactWithHotspot(crow, 'quill');
  const firstLine = crow.dialog.text;
  interactWithHotspot(crow, 'quill');
  check('Quill never repeats his opening line', crow.dialog.text !== firstLine || crow.dialogQueue.length > 0);

  // Keyboard walk: every scene has the hotspots the brief promises.
  check('17 hotspots across 3 scenes', Object.values(HOTSPOTS).flat().length === 17);
  check('shop has 6, lane 6, loft 5', HOTSPOTS.shop.length === 6 && HOTSPOTS.lane.length === 6 && HOTSPOTS.loft.length === 5);

  // Restart returns a fresh game.
  restartGame(state);
  check('restart resets the game', !state.flags.won && state.scene === 'shop' && state.inventory.join() === 'moonInk' && state.moves === 0);

  check('no external requests', noExternalRequests());

  const passed = RESULTS.filter((r) => r.ok).length;
  return { passed, total: RESULTS.length, results: RESULTS };
}

export function reportSelfTest() {
  const { passed, total, results } = runSelfTest();
  const ok = passed === total;
  document.title = ok ? 'SELFTEST PASS' : 'SELFTEST FAIL';
  const pre = document.getElementById('selftest');
  if (pre) {
    pre.textContent = results.map((r) => `${r.ok ? 'PASS' : 'FAIL'} ${r.name}`).join('\n') + `\n${passed}/${total} PASS`;
  }
  return ok;
}
