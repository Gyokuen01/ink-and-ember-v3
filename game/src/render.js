// INK & EMBER — the painter. Every background, character and HUD element is
// drawn here in code: no image files, no network, no fonts to fetch.
// Rain and stars come from a seeded generator, so the same moment always
// paints the same frame (screenshots included).

import { CANVAS_HEIGHT, CANVAS_WIDTH, GROUND_Y, HOTSPOTS, ITEMS, SCENES } from './config.js';
import { currentObjective, winEpilogue, winTitle } from './state.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function wrapText(ctx, str, maxWidth) {
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

export function drawGame(ctx, state, timeMs) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawScene(ctx, state, timeMs);
  drawTopBar(ctx, state);
  if (!state.flags.won && state.dialogQueue.length > 0) drawObjectiveChip(ctx, state);
  drawInventoryStrip(ctx, state);
  drawDialogBox(ctx, state);
  if (state.showLabels || state.tabIndex >= 0) drawHotspotLabels(ctx, state);
  if (state.showHelp) drawHelpOverlay(ctx, state);
  if (state.flags.won) drawWinScreen(ctx, state);
}

function drawScene(ctx, state, timeMs) {
  if (state.scene === 'shop') drawInkShop(ctx, state, timeMs);
  else if (state.scene === 'lane') drawRainyLane(ctx, state, timeMs);
  else drawStarLoft(ctx, state, timeMs);
  drawWren(ctx, state, timeMs);
  drawHotspotMarkers(ctx, state, timeMs);
}

function drawInkShop(ctx, state, timeMs) {
  const wall = ctx.createLinearGradient(0, 46, 0, 620);
  wall.addColorStop(0, '#3a2417');
  wall.addColorStop(1, '#241609');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 46, CANVAS_WIDTH, 574);
  // Floorboards.
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 42);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x < CANVAS_WIDTH; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y);
    ctx.lineTo(x - 24, 620);
    ctx.stroke();
  }
  // Warm lamp glow.
  const glow = ctx.createRadialGradient(640, 120, 20, 640, 120, 520);
  glow.addColorStop(0, 'rgba(255,196,110,0.34)');
  glow.addColorStop(1, 'rgba(255,196,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 46, CANVAS_WIDTH, 574);
  // Shelves with ink bottles.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(70, 150, 230, 280);
  ctx.fillStyle = '#6d4a2d';
  for (const shelfY of [210, 280, 350]) ctx.fillRect(78, shelfY, 214, 10);
  const bottleColors = ['#2b4a6f', '#6f2b4a', '#3a6f2b', '#7a5a1e', '#4a2b6f'];
  const rng = mulberry32(11);
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      const bx = 88 + col * 42;
      const by = 172 + row * 70;
      ctx.fillStyle = bottleColors[Math.floor(rng() * bottleColors.length)];
      roundRect(ctx, bx, by, 22, 34, 5);
      ctx.fill();
      ctx.fillStyle = '#d8c9a3';
      ctx.fillRect(bx + 8, by - 6, 6, 8);
    }
  }
  // Window on the night rain.
  ctx.fillStyle = '#101c2e';
  ctx.fillRect(640, 140, 300, 250);
  const night = ctx.createLinearGradient(640, 140, 940, 390);
  night.addColorStop(0, '#1d3350');
  night.addColorStop(1, '#0c1626');
  ctx.fillStyle = night;
  ctx.fillRect(650, 150, 280, 230);
  ctx.fillStyle = '#e8d27a';
  ctx.beginPath();
  ctx.arc(880, 200, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(232,210,122,0.35)';
  ctx.beginPath();
  ctx.arc(880, 200, 40, 0, Math.PI * 2);
  ctx.fill();
  const starRng = mulberry32(23);
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 26; i += 1) {
    ctx.globalAlpha = 0.4 + starRng() * 0.6;
    ctx.fillRect(655 + starRng() * 270, 155 + starRng() * 200, 2, 2);
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 10;
  ctx.strokeRect(640, 140, 300, 250);
  ctx.beginPath();
  ctx.moveTo(790, 140);
  ctx.lineTo(790, 390);
  ctx.moveTo(640, 265);
  ctx.lineTo(940, 265);
  ctx.stroke();
  // Counter and drawer.
  ctx.fillStyle = '#6d4a2d';
  ctx.fillRect(400, 490, 460, 90);
  ctx.fillStyle = '#7d5a38';
  ctx.fillRect(400, 490, 460, 12);
  ctx.fillStyle = state.flags.drawerOpen ? '#2b1a0c' : '#4a2f1c';
  ctx.fillRect(470, 500, 130, 60);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.strokeRect(470, 500, 130, 60);
  ctx.beginPath();
  ctx.arc(535, 530, 7, 0, Math.PI * 2);
  ctx.stroke();
  if (state.flags.drawerOpen) {
    ctx.fillStyle = '#e8d27a';
    ctx.beginPath();
    ctx.moveTo(535, 512);
    ctx.lineTo(560, 548);
    ctx.lineTo(510, 548);
    ctx.closePath();
    ctx.fill();
  }
  // Ink jars on the counter.
  ctx.fillStyle = '#1e2a4a';
  roundRect(ctx, 640, 452, 34, 40, 6);
  ctx.fill();
  ctx.fillStyle = '#4a1e3a';
  roundRect(ctx, 700, 458, 30, 34, 6);
  ctx.fill();
  // Front door.
  ctx.fillStyle = '#3a2417';
  ctx.fillRect(1140, 280, 120, 290);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 4;
  ctx.strokeRect(1146, 286, 108, 278);
  ctx.fillStyle = '#e8d27a';
  ctx.beginPath();
  ctx.arc(1158, 430, 6, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'LANE →', 1200, 330, 'bold 15px Georgia, serif', '#e8d27a', 'center');
  drawQuillCrow(ctx, state, timeMs);
}

function drawQuillCrow(ctx, state, timeMs) {
  const x = 940;
  const y = 385;
  const bob = Math.sin(timeMs / 600) * 2;
  ctx.fillStyle = '#14100e';
  // Tail.
  ctx.beginPath();
  ctx.moveTo(x - 18, y + 18 + bob);
  ctx.lineTo(x - 46, y + 34 + bob);
  ctx.lineTo(x - 30, y + 8 + bob);
  ctx.closePath();
  ctx.fill();
  // Body.
  ctx.beginPath();
  ctx.ellipse(x, y + bob, 30, 38, -0.25, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#241c18';
  ctx.beginPath();
  ctx.ellipse(x - 6, y + 6 + bob, 20, 26, -0.5, 0, Math.PI * 2);
  ctx.fill();
  // Head and beak.
  ctx.fillStyle = '#14100e';
  ctx.beginPath();
  ctx.arc(x + 22, y - 34 + bob, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8a03a';
  ctx.beginPath();
  ctx.moveTo(x + 34, y - 38 + bob);
  ctx.lineTo(x + 56, y - 30 + bob);
  ctx.lineTo(x + 34, y - 28 + bob);
  ctx.closePath();
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#f5e6a3';
  ctx.beginPath();
  ctx.arc(x + 26, y - 38 + bob, 3.5, 0, Math.PI * 2);
  ctx.fill();
  // Legs on the sill.
  ctx.strokeStyle = '#d8a03a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 36 + bob);
  ctx.lineTo(x - 8, y + 48);
  ctx.moveTo(x + 8, y + 36 + bob);
  ctx.lineTo(x + 8, y + 48);
  ctx.stroke();
  // The brass key glints under his wing after the trade is offered.
  if (state.flags.talkedCrow && !state.flags.tradedCrow) {
    ctx.fillStyle = '#e8c25a';
    ctx.beginPath();
    ctx.arc(x - 34, y + 20 + bob, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRainyLane(ctx, state, timeMs) {
  const sky = ctx.createLinearGradient(0, 46, 0, 620);
  sky.addColorStop(0, '#0e1a2e');
  sky.addColorStop(1, '#1d2f4a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 46, CANVAS_WIDTH, 574);
  // Rooftops.
  ctx.fillStyle = '#131c2c';
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.lineTo(220, 190);
  ctx.lineTo(430, 300);
  ctx.lineTo(640, 210);
  ctx.lineTo(860, 300);
  ctx.lineTo(1080, 200);
  ctx.lineTo(1280, 290);
  ctx.lineTo(1280, 46);
  ctx.lineTo(0, 46);
  ctx.closePath();
  ctx.fill();
  // Lit windows on the roofs.
  ctx.fillStyle = 'rgba(255,196,110,0.85)';
  const winRng = mulberry32(41);
  for (let i = 0; i < 14; i += 1) {
    ctx.fillRect(40 + winRng() * 1180, 240 + winRng() * 50, 12, 16);
  }
  // Cobbles.
  ctx.fillStyle = '#232d3d';
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 42);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 1;
  for (let y = GROUND_Y + 10; y < 620; y += 12) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y);
    ctx.stroke();
  }
  for (let x = 0; x < CANVAS_WIDTH; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y);
    ctx.lineTo(x - 12, 620);
    ctx.stroke();
  }
  // Puddle reflections.
  ctx.fillStyle = 'rgba(120,160,220,0.16)';
  ctx.beginPath();
  ctx.ellipse(240, 600, 130, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(980, 606, 170, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Apothecary sign.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(170, 240, 200, 150);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.strokeRect(170, 240, 200, 150);
  text(ctx, 'APOTHECARY', 270, 290, 'bold 20px Georgia, serif', '#e8d27a', 'center');
  text(ctx, state.flags.won ? 'OPEN' : 'CLOSED', 270, 330, 'bold 26px Georgia, serif', state.flags.won ? '#8fd07a' : '#c96a5a', 'center');
  // Gutter grate.
  ctx.fillStyle = '#10151d';
  ctx.fillRect(120, 520, 180, 80);
  ctx.strokeStyle = '#5a6a7a';
  ctx.lineWidth = 4;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(135 + i * 34, 525);
    ctx.lineTo(135 + i * 34, 595);
    ctx.stroke();
  }
  if (!state.flags.hasShiny) {
    const glint = 0.5 + 0.5 * Math.sin(timeMs / 300);
    ctx.fillStyle = `rgba(232,210,122,${0.5 + glint * 0.5})`;
    ctx.beginPath();
    ctx.arc(210, 560, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fish barrel.
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.ellipse(425, 430, 65, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(360, 430, 130, 150);
  ctx.beginPath();
  ctx.ellipse(425, 580, 65, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b1a0c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(360, 480);
  ctx.lineTo(490, 480);
  ctx.moveTo(360, 530);
  ctx.lineTo(490, 530);
  ctx.stroke();
  if (!hasItemIn(state, 'copperFish') && !state.flags.misoFed) {
    ctx.fillStyle = '#c97a4a';
    ctx.beginPath();
    ctx.ellipse(425, 428, 26, 8, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(448, 424);
    ctx.lineTo(468, 414);
    ctx.lineTo(462, 430);
    ctx.closePath();
    ctx.fill();
  }
  // Stair door to the loft.
  ctx.fillStyle = '#2b1a2e';
  ctx.fillRect(820, 240, 180, 340);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 4;
  ctx.strokeRect(826, 246, 168, 328);
  text(ctx, 'STAR LOFT', 910, 300, 'bold 16px Georgia, serif', '#e8d27a', 'center');
  text(ctx, '↑', 910, 350, 'bold 34px Georgia, serif', '#e8d27a', 'center');
  // Lamppost with warm glow.
  const lampGlow = ctx.createRadialGradient(1065, 250, 10, 1065, 250, 190);
  lampGlow.addColorStop(0, 'rgba(255,196,110,0.5)');
  lampGlow.addColorStop(1, 'rgba(255,196,110,0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(880, 60, 380, 380);
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(1060, 260, 10, 320);
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath();
  ctx.ellipse(1065, 250, 26, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.ellipse(1065, 250, 16, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  drawMisoCat(ctx, state, timeMs);
  drawRain(ctx, timeMs);
}

function hasItemIn(state, itemId) {
  return state.inventory.includes(itemId);
}

function drawRain(ctx, timeMs) {
  const rng = mulberry32(97);
  const drops = [];
  for (let i = 0; i < 90; i += 1) {
    drops.push({ x: rng() * CANVAS_WIDTH, y: rng() * 574, len: 10 + rng() * 14, speed: 420 + rng() * 260 });
  }
  ctx.strokeStyle = 'rgba(170,200,240,0.35)';
  ctx.lineWidth = 1.5;
  for (const drop of drops) {
    const fall = ((timeMs / 1000) * drop.speed + drop.y) % 574;
    ctx.beginPath();
    ctx.moveTo(drop.x, 46 + fall);
    ctx.lineTo(drop.x - 4, 46 + fall + drop.len);
    ctx.stroke();
  }
}

function drawMisoCat(ctx, state, timeMs) {
  const x = 695;
  const y = 540;
  const breathe = Math.sin(timeMs / 700) * 1.5;
  ctx.fillStyle = '#c97a2e';
  // Tail curled around.
  ctx.beginPath();
  ctx.ellipse(x - 34, y + 22, 30, 10, 0.4, 0, Math.PI * 2);
  ctx.fill();
  // Body.
  ctx.beginPath();
  ctx.ellipse(x, y + breathe, 42, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head.
  ctx.beginPath();
  ctx.arc(x + 38, y - 22 + breathe, 20, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.moveTo(x + 24, y - 36 + breathe);
  ctx.lineTo(x + 28, y - 52 + breathe);
  ctx.lineTo(x + 38, y - 38 + breathe);
  ctx.closePath();
  ctx.moveTo(x + 44, y - 38 + breathe);
  ctx.lineTo(x + 52, y - 52 + breathe);
  ctx.lineTo(x + 54, y - 34 + breathe);
  ctx.closePath();
  ctx.fill();
  // Eyes: green, half-closed when fed.
  ctx.fillStyle = '#7ac74a';
  if (state.flags.misoFed) {
    ctx.fillRect(x + 44, y - 24 + breathe, 8, 2);
  } else {
    ctx.beginPath();
    ctx.arc(x + 48, y - 24 + breathe, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Whiskers.
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 54, y - 18 + breathe);
  ctx.lineTo(x + 74, y - 22 + breathe);
  ctx.moveTo(x + 54, y - 14 + breathe);
  ctx.lineTo(x + 74, y - 12 + breathe);
  ctx.stroke();
}

function drawStarLoft(ctx, state, timeMs) {
  const wall = ctx.createLinearGradient(0, 46, 0, 620);
  wall.addColorStop(0, '#141a33');
  wall.addColorStop(1, '#0a0e20');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 46, CANVAS_WIDTH, 574);
  // Wooden floor.
  ctx.fillStyle = '#33241a';
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 42);
  // Sky window with the star-path.
  ctx.fillStyle = '#05070f';
  ctx.fillRect(560, 130, 320, 260);
  const sky = ctx.createLinearGradient(560, 130, 880, 390);
  sky.addColorStop(0, '#0d1730');
  sky.addColorStop(1, '#05070f');
  ctx.fillStyle = sky;
  ctx.fillRect(570, 140, 300, 240);
  const starRng = mulberry32(53);
  const stars = [];
  for (let i = 0; i < 40; i += 1) {
    stars.push({ x: 575 + starRng() * 290, y: 145 + starRng() * 225, r: 1 + starRng() * 2 });
  }
  if (state.flags.starPathAwake) {
    // The star-path: a bright chain of stars across the window.
    ctx.strokeStyle = 'rgba(232,210,122,0.9)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(585, 350);
    ctx.lineTo(650, 280);
    ctx.lineTo(720, 300);
    ctx.lineTo(790, 210);
    ctx.lineTo(855, 170);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a3';
    for (const point of [[585, 350], [650, 280], [720, 300], [790, 210], [855, 170]]) {
      ctx.beginPath();
      ctx.arc(point[0], point[1], 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,233,163,0.25)';
    ctx.beginPath();
    ctx.arc(720, 260, 120, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  for (const star of stars) {
    ctx.globalAlpha = state.flags.starPathAwake ? 0.9 : 0.35 + star.r * 0.15;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 10;
  ctx.strokeRect(560, 130, 320, 260);
  ctx.beginPath();
  ctx.moveTo(720, 130);
  ctx.lineTo(720, 390);
  ctx.moveTo(560, 260);
  ctx.lineTo(880, 260);
  ctx.stroke();
  // Brass telescope.
  ctx.fillStyle = '#8a6a2a';
  ctx.save();
  ctx.translate(260, 420);
  ctx.rotate(-0.5);
  ctx.fillRect(-90, -16, 180, 32);
  ctx.fillStyle = '#c9a83a';
  ctx.fillRect(70, -20, 34, 40);
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(-110, -10, 24, 20);
  ctx.restore();
  ctx.fillStyle = '#4a2f1c';
  ctx.beginPath();
  ctx.moveTo(260, 436);
  ctx.lineTo(220, 578);
  ctx.lineTo(300, 578);
  ctx.closePath();
  ctx.fill();
  // Chart table.
  ctx.fillStyle = '#6d4a2d';
  ctx.fillRect(940, 430, 200, 150);
  ctx.fillStyle = '#7d5a38';
  ctx.fillRect(940, 430, 200, 10);
  ctx.fillStyle = '#e8dcc0';
  ctx.save();
  ctx.translate(1040, 500);
  ctx.rotate(0.06);
  ctx.fillRect(-70, -40, 140, 80);
  ctx.restore();
  ctx.strokeStyle = '#3a5a8a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(1030, 495, 18, 0, Math.PI * 2);
  ctx.stroke();
  // Crate of old charts.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(60, 520, 150, 90);
  ctx.strokeStyle = '#2b1a0c';
  ctx.lineWidth = 3;
  ctx.strokeRect(60, 520, 150, 90);
  ctx.beginPath();
  ctx.moveTo(60, 565);
  ctx.lineTo(210, 565);
  ctx.stroke();
  // Star chest.
  const chestGlow = state.flags.starPathAwake && !state.flags.won;
  ctx.fillStyle = '#4a2b6f';
  roundRect(ctx, 620, 480, 180, 110, 12);
  ctx.fill();
  ctx.fillStyle = '#5a3a8a';
  ctx.fillRect(620, 480, 180, 26);
  ctx.fillStyle = chestGlow ? '#ffd98a' : '#8a7a5a';
  ctx.beginPath();
  ctx.arc(710, 512, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.strokeRect(620, 480, 180, 110);
  if (chestGlow) {
    ctx.fillStyle = 'rgba(255,217,138,0.35)';
    ctx.beginPath();
    ctx.ellipse(710, 470, 90, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (state.flags.won) {
    // The First Star, risen from the open chest.
    const rise = 40 + Math.sin(timeMs / 500) * 6;
    const glow = ctx.createRadialGradient(710, 440 - rise, 4, 710, 440 - rise, 90);
    glow.addColorStop(0, 'rgba(255,240,180,0.95)');
    glow.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(710, 440 - rise, 90, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3c0';
    ctx.beginPath();
    ctx.arc(710, 440 - rise, 18, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWren(ctx, state, timeMs) {
  const { x, y } = state.wren;
  const bob = state.wren.walking ? Math.abs(Math.sin(timeMs / 110)) * 5 : Math.sin(timeMs / 800) * 1.5;
  const cloak = state.scene === 'lane' ? '#2e4a6f' : '#5a2e4a';
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x, y + 4, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cloak.
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(x - 26, y - bob);
  ctx.quadraticCurveTo(x - 30, y - 78 - bob, x, y - 84 - bob);
  ctx.quadraticCurveTo(x + 30, y - 78 - bob, x + 26, y - bob);
  ctx.closePath();
  ctx.fill();
  // Hood.
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.arc(x, y - 84 - bob, 17, 0, Math.PI * 2);
  ctx.fill();
  // Face.
  ctx.fillStyle = '#f2d5b0';
  ctx.beginPath();
  ctx.arc(x + state.wren.facing * 5, y - 82 - bob, 10, 0, Math.PI * 2);
  ctx.fill();
  // Ink pot in hand.
  ctx.fillStyle = '#1e2a4a';
  ctx.fillRect(x + state.wren.facing * 22 - 7, y - 46 - bob, 14, 16);
  ctx.fillStyle = '#d8c9a3';
  ctx.fillRect(x + state.wren.facing * 22 - 4, y - 52 - bob, 8, 7);
  // Scarf.
  ctx.fillStyle = '#e8c25a';
  ctx.fillRect(x - 14, y - 70 - bob, 28, 6);
  ctx.fillRect(x + state.wren.facing * 12 - 4, y - 70 - bob, 8, 20);
}

function drawHotspotMarkers(ctx, state, timeMs) {
  const pulse = 0.6 + 0.4 * Math.sin(timeMs / 400);
  for (const hotspot of HOTSPOTS[state.scene]) {
    const isHovered = state.hovered === hotspot.id;
    const isTabbed = state.tabIndex >= 0 && HOTSPOTS[state.scene][state.tabIndex].id === hotspot.id;
    if (!isHovered && !isTabbed && !state.showLabels) continue;
    const cx = hotspot.x + hotspot.w / 2;
    const cy = hotspot.y + hotspot.h / 2;
    ctx.strokeStyle = isHovered || isTabbed ? `rgba(232,210,122,${0.55 + pulse * 0.45})` : 'rgba(232,210,122,0.45)';
    ctx.lineWidth = isHovered || isTabbed ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(hotspot.x, hotspot.y, hotspot.w, hotspot.h);
    ctx.setLineDash([]);
    if (isHovered || isTabbed) {
      ctx.fillStyle = 'rgba(232,210,122,0.9)';
      ctx.beginPath();
      ctx.arc(cx, hotspot.y - 12, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawHotspotLabels(ctx, state) {
  ctx.font = 'bold 14px Georgia, serif';
  for (const hotspot of HOTSPOTS[state.scene]) {
    const cx = hotspot.x + hotspot.w / 2;
    const labelY = Math.max(64, hotspot.y - 8);
    const width = ctx.measureText(hotspot.label).width + 16;
    ctx.fillStyle = 'rgba(10,10,18,0.78)';
    roundRect(ctx, cx - width / 2, labelY - 16, width, 22, 8);
    ctx.fill();
    text(ctx, hotspot.label, cx, labelY, 'bold 14px Georgia, serif', '#f2e6c0', 'center');
  }
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = '#0d0d16';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 46);
  text(ctx, 'INK & EMBER', 18, 30, 'bold 20px Georgia, serif', '#e8c25a');
  text(ctx, "— Wren's Midnight Errand", 168, 30, 'italic 15px Georgia, serif', '#b8a888');
  text(ctx, SCENES[state.scene].name, 640, 21, 'bold 15px Georgia, serif', '#f2e6c0', 'center');
  text(ctx, SCENES[state.scene].sub, 640, 39, '12px Georgia, serif', '#8a8070', 'center');
  const minutes = Math.floor(state.elapsed / 60);
  const seconds = Math.floor(state.elapsed % 60);
  const clock = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  text(ctx, `Moves ${state.moves} · ${clock}`, 1060, 30, '15px Georgia, serif', '#d8c9a3', 'center');
  text(ctx, state.muted ? 'M · muted' : 'M · sound', 1215, 30, '13px Georgia, serif', '#8a8070', 'center');
}

function drawObjectiveChip(ctx, state) {
  const objective = currentObjective(state);
  if (!objective) return;
  const label = `NEXT ◆ ${objective.text}`;
  ctx.font = 'bold 15px Georgia, serif';
  const width = ctx.measureText(label).width + 28;
  const x = (CANVAS_WIDTH - width) / 2;
  ctx.fillStyle = 'rgba(20,16,8,0.85)';
  roundRect(ctx, x, 54, width, 30, 15);
  ctx.fill();
  ctx.strokeStyle = '#e8c25a';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, 54, width, 30, 15);
  ctx.stroke();
  text(ctx, label, CANVAS_WIDTH / 2, 74, 'bold 15px Georgia, serif', '#ffe9a3', 'center');
}

function drawItemIcon(ctx, itemId, x, y, size) {
  const s = size;
  ctx.save();
  ctx.translate(x, y);
  if (itemId === 'moonInk') {
    ctx.fillStyle = '#1e2a4a';
    roundRect(ctx, -s * 0.28, -s * 0.3, s * 0.56, s * 0.62, 4);
    ctx.fill();
    ctx.fillStyle = '#d8c9a3';
    ctx.fillRect(-s * 0.12, -s * 0.44, s * 0.24, s * 0.16);
    ctx.fillStyle = '#8a9ac9';
    ctx.beginPath();
    ctx.arc(0, s * 0.05, s * 0.12, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'silverButton') {
    ctx.fillStyle = '#c9c9d8';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a8a9a';
    for (const [dx, dy] of [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]]) {
      ctx.beginPath();
      ctx.arc(dx * s, dy * s, s * 0.05, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (itemId === 'brassKey') {
    ctx.strokeStyle = '#e8c25a';
    ctx.lineWidth = s * 0.09;
    ctx.beginPath();
    ctx.arc(-s * 0.14, 0, s * 0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.06, 0);
    ctx.lineTo(s * 0.42, 0);
    ctx.moveTo(s * 0.3, 0);
    ctx.lineTo(s * 0.3, s * 0.16);
    ctx.moveTo(s * 0.42, 0);
    ctx.lineTo(s * 0.42, s * 0.16);
    ctx.stroke();
  } else if (itemId === 'starChart') {
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(-s * 0.3, -s * 0.36, s * 0.6, s * 0.72);
    ctx.strokeStyle = '#3a5a8a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-s * 0.08, -s * 0.1, s * 0.14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#e8c25a';
    ctx.beginPath();
    ctx.arc(s * 0.12, s * 0.14, s * 0.07, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'copperFish') {
    ctx.fillStyle = '#c97a4a';
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.34, s * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, 0);
    ctx.lineTo(-s * 0.48, -s * 0.16);
    ctx.lineTo(-s * 0.48, s * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(s * 0.2, -s * 0.04, s * 0.04, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawInventoryStrip(ctx, state) {
  ctx.fillStyle = '#14101c';
  ctx.fillRect(0, 624, CANVAS_WIDTH, 76);
  ctx.fillStyle = '#241c30';
  ctx.fillRect(0, 624, CANVAS_WIDTH, 2);
  text(ctx, 'Satchel', 18, 668, 'bold 15px Georgia, serif', '#b8a888');
  const slotSize = 56;
  const startX = 110;
  for (let i = 0; i < 5; i += 1) {
    const x = startX + i * (slotSize + 12);
    const y = 632;
    ctx.fillStyle = state.selected === state.inventory[i] ? '#3a2f16' : '#1e1826';
    roundRect(ctx, x, y, slotSize, slotSize, 8);
    ctx.fill();
    ctx.strokeStyle = state.selected === state.inventory[i] ? '#e8c25a' : '#4a3a5a';
    ctx.lineWidth = state.selected === state.inventory[i] ? 2.5 : 1.5;
    roundRect(ctx, x, y, slotSize, slotSize, 8);
    ctx.stroke();
    const itemId = state.inventory[i];
    if (itemId) {
      drawItemIcon(ctx, itemId, x + slotSize / 2, y + slotSize / 2, slotSize);
      text(ctx, String(i + 1), x + 8, y + 14, '11px Georgia, serif', '#8a8070');
    }
  }
  const held = state.selected ? ITEMS[state.selected] : null;
  const detail = held
    ? `Holding: ${held.name} — ${held.blurb}`
    : state.inventory.length === 0
      ? 'Satchel empty — click a hotspot to find something.'
      : 'Click an item to hold it, then click a hotspot to use it there.';
  text(ctx, detail, 480, 668, 'italic 15px Georgia, serif', held ? '#ffe9a3' : '#b8a888');
  const done = state.objectivesDone.filter(Boolean).length;
  text(ctx, `Objectives ${done}/6`, 1215, 668, '15px Georgia, serif', '#d8c9a3', 'center');
}

function drawDialogBox(ctx, state) {
  ctx.fillStyle = '#0d0d16';
  ctx.fillRect(0, 704, CANVAS_WIDTH, 96);
  ctx.fillStyle = '#241c30';
  ctx.fillRect(0, 704, CANVAS_WIDTH, 2);
  const dialog = state.dialog;
  const shownText = dialog.text.slice(0, dialog.shown);
  text(ctx, dialog.speaker, 24, 734, 'bold 16px Georgia, serif', '#e8c25a');
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, shownText, CANVAS_WIDTH - 48);
  lines.slice(0, 2).forEach((line, i) => {
    text(ctx, line, 24, 760 + i * 22, '17px Georgia, serif', '#f2e6c0');
  });
  if (state.dialogQueue.length > 1 || dialog.shown < dialog.text.length) {
    text(ctx, 'click to continue ▸', 1256, 734, '13px Georgia, serif', '#8a8070', 'right');
  }
}

function drawWinScreen(ctx, state) {
  ctx.fillStyle = 'rgba(5,5,12,0.72)';
  ctx.fillRect(0, 46, CANVAS_WIDTH, 578);
  ctx.fillStyle = 'rgba(20,16,8,0.92)';
  roundRect(ctx, 290, 180, 700, 320, 18);
  ctx.fill();
  ctx.strokeStyle = '#e8c25a';
  ctx.lineWidth = 2;
  roundRect(ctx, 290, 180, 700, 320, 18);
  ctx.stroke();
  text(ctx, winTitle(), 640, 250, 'bold 34px Georgia, serif', '#ffe9a3', 'center');
  const minutes = Math.floor(state.elapsed / 60);
  const seconds = Math.floor(state.elapsed % 60);
  const clock = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  text(
    ctx,
    `Finished in ${state.moves} moves · ${clock} · all six objectives complete`,
    640,
    292,
    '17px Georgia, serif',
    '#d8c9a3',
    'center',
  );
  ctx.font = 'italic 17px Georgia, serif';
  const lines = wrapText(ctx, winEpilogue(), 620);
  lines.forEach((line, i) => {
    text(ctx, line, 640, 336 + i * 24, 'italic 17px Georgia, serif', '#f2e6c0', 'center');
  });
  text(ctx, 'Click anywhere to play again', 640, 470, 'bold 16px Georgia, serif', '#e8c25a', 'center');
}

function drawHelpOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(5,5,12,0.8)';
  ctx.fillRect(0, 46, CANVAS_WIDTH, 578);
  ctx.fillStyle = 'rgba(20,16,8,0.95)';
  roundRect(ctx, 340, 200, 600, 220, 16);
  ctx.fill();
  ctx.strokeStyle = '#e8c25a';
  ctx.lineWidth = 2;
  roundRect(ctx, 340, 200, 600, 220, 16);
  ctx.stroke();
  text(ctx, 'How to play', 640, 246, 'bold 24px Georgia, serif', '#ffe9a3', 'center');
  const helpLines = [
    'Click a hotspot to walk there and use it. Click an item, then a hotspot, to use the item there.',
    'Tab cycles hotspots · Enter uses the highlighted one · 1–5 picks an item',
    'H shows hotspot labels · M mutes the sound · Esc closes this help',
  ];
  helpLines.forEach((line, i) => {
    text(ctx, line, 640, 292 + i * 30, '16px Georgia, serif', '#f2e6c0', 'center');
  });
  text(ctx, 'Press Esc to close', 640, 396, 'italic 14px Georgia, serif', '#8a8070', 'center');
}
