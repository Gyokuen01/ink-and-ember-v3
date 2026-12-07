// INK & EMBER — Wren's Midnight Errand: the world data.
// Every scene, hotspot, item, dialogue line and wrong-pairing hint lives here,
// so the story can be read (and re-balanced) without touching the engine.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;
export const GROUND_Y = 578;
export const SCENE_TOP = 46;
export const WALK_SPEED = 340;

export const SCENES = {
  shop: {
    id: 'shop',
    name: 'The Ink Shop',
    sub: 'Candlewick Lane · midnight',
    ground: GROUND_Y,
  },
  lane: {
    id: 'lane',
    name: 'Candlewick Lane',
    sub: 'rain on the cobbles',
    ground: GROUND_Y,
  },
  loft: {
    id: 'loft',
    name: 'The Star Loft',
    sub: 'above the roofs',
    ground: GROUND_Y,
  },
};

// A hotspot: where it is, what the cursor says, what it is called.
// kind: talk (an NPC), take (pick something up), use (needs an item),
// exit (walk to another scene), look (flavour, always answers).
export const HOTSPOTS = {
  shop: [
    { id: 'shelves', label: 'Ink shelves', kind: 'look', x: 70, y: 150, w: 230, h: 280 },
    { id: 'window', label: 'Shop window', kind: 'look', x: 640, y: 140, w: 300, h: 250 },
    { id: 'quill', label: 'Quill the crow', kind: 'talk', x: 880, y: 330, w: 120, h: 90 },
    { id: 'counter', label: 'Counter', kind: 'look', x: 630, y: 490, w: 230, h: 80 },
    { id: 'drawer', label: 'Locked drawer', kind: 'use', x: 470, y: 500, w: 130, h: 60 },
    { id: 'door', label: 'Front door · to the Lane', kind: 'exit', x: 1140, y: 280, w: 120, h: 290 },
  ],
  lane: [
    { id: 'apothecary', label: 'Apothecary sign', kind: 'look', x: 170, y: 240, w: 200, h: 150 },
    { id: 'gutter', label: 'Gutter grate', kind: 'take', x: 120, y: 520, w: 180, h: 80 },
    { id: 'fishbarrel', label: 'Fish barrel', kind: 'take', x: 360, y: 430, w: 130, h: 150 },
    { id: 'miso', label: 'Miso the cat', kind: 'talk', x: 640, y: 500, w: 110, h: 80 },
    { id: 'stairs', label: 'Stair door · to the Loft', kind: 'exit', x: 820, y: 240, w: 180, h: 340 },
    { id: 'lamppost', label: 'Lamppost', kind: 'look', x: 1020, y: 220, w: 90, h: 360 },
  ],
  loft: [
    { id: 'telescope', label: 'Brass telescope', kind: 'use', x: 180, y: 300, w: 160, h: 280 },
    { id: 'skywindow', label: 'Sky window', kind: 'look', x: 560, y: 130, w: 320, h: 260 },
    { id: 'chest', label: 'Star chest', kind: 'use', x: 620, y: 480, w: 180, h: 110 },
    { id: 'charttable', label: 'Chart table', kind: 'look', x: 940, y: 430, w: 200, h: 150 },
    { id: 'crate', label: 'Crate of old charts', kind: 'look', x: 60, y: 520, w: 150, h: 90 },
  ],
};

export const EXITS = {
  door: 'lane',
  stairs: 'loft',
};

export const ITEMS = {
  moonInk: {
    id: 'moonInk',
    name: 'Moon Ink',
    blurb: 'Dark as midnight, bright as a promise.',
  },
  silverButton: {
    id: 'silverButton',
    name: 'Silver Button',
    blurb: 'Bright as a coin, light as a secret. Crows love it.',
  },
  brassKey: {
    id: 'brassKey',
    name: 'Brass Key',
    blurb: "Warm from Quill's wing.",
  },
  starChart: {
    id: 'starChart',
    name: 'Star Chart',
    blurb: 'The sky, folded small.',
  },
  copperFish: {
    id: 'copperFish',
    name: 'Copper Fish',
    blurb: 'Smells of the morning market. Cats love it.',
  },
};

export const OBJECTIVES = [
  'Ask Quill where the First Star went',
  'Find something shiny',
  'Trade the shiny for the Brass Key',
  'Open the drawer',
  'Wake the star-path',
  'Open the chest and bring the First Star home',
];

export const LINES = {
  wren: {
    intro: 'The First Star ink is gone. Without it, no wish in Candlewick Lane gets written tonight.',
    shelves: 'Row on row of ink — squid, beetle, plum — but no First Star. It was here this morning.',
    window: 'Rain on the glass. Somewhere out there, over the roofs, my ink is getting further away.',
    counter: 'The counter is wiped clean. Whoever took the ink knew exactly where it slept.',
    lamppost: 'The lamppost hums. Moths crowd the light like small, hopeful commas.',
    apothecary: 'The apothecary sign says CLOSED. It has said that all week. Nobody tells Wren why.',
    skywindow: 'The sky is a black page. The star-path sleeps — nothing up there is awake yet.',
    charttable: 'Charts of skies Wren has never sailed. Tonight she will need one of them.',
    crate: 'Old charts, curling at the edges. One is labelled, in a careful hand: DO NOT FOLLOW.',
    gutterEmpty: 'Only rain in the gutter now. And one very smug reflection of Wren.',
    barrelEmpty: 'Empty barrels and fish bones. The market closed hours ago.',
    drawerLocked: 'Locked. A small brass lock, and a keyhole shaped like a feather.',
    drawerEmpty: 'The drawer is open. It smells of cedar and old starlight.',
    telescopeDark: 'The telescope points at a dark sky. It needs a chart to know where to look.',
    chestLocked: 'Locked tight. The stars above it are dark — the chest opens when the sky is right.',
    stairsBlocked: 'Miso does not move. Miso guards the stairs. Miso is very good at her job.',
  },
  crow: {
    first: 'I saw it go — up, over the roofs, quick as a wink. Something shiny took it, or something shiny can buy it back.',
    shiny: 'Shiny! Shiny shiny — trade? Trade for the little brass key under my wing?',
    afterKey: 'The drawer, Wren. The drawer under the counter. The key knows the way.',
    afterDrawer: 'The sky is waiting, Wren. Wake the star-path and the chest will remember how to open.',
    idle: 'Caw. The night is young and the roofs are full of secrets.',
    aboutSky: 'The sky? The sky is a page, Wren. You of all people should know how to wake one.',
  },
  cat: {
    first: 'Miso does not move. Miso guards the stairs. Miso is very good at her job.',
    withFish: "Miso smells the fish. Miso's tail goes still. A trade, perhaps?",
    afterFish: 'Miso crunches happily and steps aside. The stairs are yours, Wren.',
    fed: 'Miso washes a paw and pretends the stairs were never guarded at all.',
  },
};

// What Wren says when she reads Miso while holding the Copper Fish.
export const WREN_CAT_WITH_FISH = 'Miso is watching the fish. Miso is watching Wren. Wren is holding the fish very, very still.';

// Every wrong item-on-hotspot pairing answers with a nudge toward the right one.
export const WRONG_HINTS = {
  'moonInk:quill': 'Quill wants something that glints, not something that writes.',
  'moonInk:chest': 'The chest opens when the sky is right, not with ink.',
  'moonInk:telescope': 'Ink will not aim the stars.',
  'silverButton:drawer': 'The drawer wants a key, not a button.',
  'silverButton:chest': 'The chest is not a crow. It wants the sky, not shine.',
  'silverButton:telescope': 'The telescope has no use for a button. It wants a chart.',
  'brassKey:chest': 'The key turns nothing here — the chest opens when the sky is right.',
  'brassKey:telescope': 'The telescope needs a chart, not a key.',
  'brassKey:miso': 'Miso sniffs the key, unimpressed. Cats do not trade in keys.',
  'starChart:quill': 'Quill has seen the sky. He wants something shiny.',
  'starChart:drawer': 'The drawer is already open. The chart belongs to the telescope.',
  'starChart:chest': 'The chart is for aiming, not opening. Point the telescope first.',
  'copperFish:quill': 'Quill eyes the fish, then the button. Crows trade shiny for shiny.',
  'copperFish:drawer': 'The drawer does not eat.',
  'copperFish:telescope': 'The telescope does not eat either. Miso does.',
  'copperFish:chest': 'The chest does not eat. Miso does.',
};

export const WIN_TITLE = 'The First Star is home';
export const WIN_EPILOGUE =
  'Quill keeps the button. Miso keeps the windowsill. Wren keeps the First Star — and below, the apothecary sign flips back: OPEN.';
export const WIN_LINE =
  'The chest sighs open. Inside, the First Star ink glows like a held breath — and Candlewick Lane can wish again.';

export const HELP_LINES = [
  'Click a hotspot to walk there and use it. Click an item, then a hotspot, to use the item there.',
  'Tab cycles hotspots · Enter uses the highlighted one · 1–5 picks an item',
  'H shows hotspot labels · M mutes the sound · Esc closes this help',
];
