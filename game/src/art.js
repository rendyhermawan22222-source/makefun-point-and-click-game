// Every picture in the game is painted here, in code: night-market, harbour and kitchen
// scenes, the characters, and the inventory icons. Warm lantern light, deep indigo night,
// silhouettes that read at a glance. No image files are loaded anywhere.

import { FIELD, LAYOUT, PALETTE } from './config.js';
import { createRandom } from './random.js';
import { HOTSPOTS } from './data.js';

const { width: W } = FIELD;
const GROUND = LAYOUT.groundY;

/** Seeded scatter, cached per key, so stars and fireflies never move between frames. */
const scatterCache = new Map();
function scatter(key, count, seed, x0, y0, x1, y1) {
  if (!scatterCache.has(key)) {
    const rnd = createRandom(seed);
    const pts = [];
    for (let i = 0; i < count; i += 1) pts.push({ x: x0 + rnd() * (x1 - x0), y: y0 + rnd() * (y1 - y0), r: 0.6 + rnd() * 1.8, p: rnd() * Math.PI * 2 });
    scatterCache.set(key, pts);
  }
  return scatterCache.get(key);
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function nightSky(ctx, t, dawn) {
  const g = ctx.createLinearGradient(0, LAYOUT.sceneTop, 0, LAYOUT.sceneBottom);
  if (dawn) {
    g.addColorStop(0, PALETTE.dawnSkyTop);
    g.addColorStop(1, PALETTE.dawnSkyBottom);
  } else {
    g.addColorStop(0, PALETTE.nightSkyTop);
    g.addColorStop(0.7, PALETTE.nightSkyBottom);
    g.addColorStop(1, '#5e3a5e');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, LAYOUT.sceneTop, W, LAYOUT.sceneBottom - LAYOUT.sceneTop);
  if (!dawn) {
    for (const s of scatter('stars', 90, 7, 0, LAYOUT.sceneTop + 6, W, 300)) {
      ctx.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(t * 0.7 + s.p));
      ctx.fillStyle = '#fff6d8';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // A low moon, painterly and big.
    glow(ctx, 1150, 120, 90, '#ffe9b0', 0.5);
    ctx.fillStyle = '#ffedbe';
    ctx.beginPath();
    ctx.arc(1150, 120, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2d492';
    ctx.beginPath();
    ctx.arc(1140, 112, 7, 0, Math.PI * 2);
    ctx.arc(1162, 130, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function ground(ctx, base, light) {
  const g = ctx.createLinearGradient(0, GROUND - 40, 0, LAYOUT.sceneBottom);
  g.addColorStop(0, light);
  g.addColorStop(1, base);
  ctx.fillStyle = g;
  ctx.fillRect(0, GROUND - 40, W, LAYOUT.sceneBottom - GROUND + 40);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, GROUND - 40, W, 4);
}

/** A string of paper lanterns between two points, swaying gently. */
function lanternString(ctx, x0, y0, x1, y1, t) {
  ctx.strokeStyle = 'rgba(20,10,20,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 46, x1, y1);
  ctx.stroke();
  const colors = ['#ff5f45', '#ff9d3c', '#f2c94c', '#e5538a', '#3fc1b0'];
  for (let i = 0; i < 7; i += 1) {
    const u = (i + 0.5) / 7;
    const x = x0 + (x1 - x0) * u;
    const y = Math.max(y0, y1) + 46 * 2 * u * (1 - u) * 2 - 20;
    const sway = Math.sin(t * 0.9 + i * 1.3) * 3;
    const c = colors[i % colors.length];
    glow(ctx, x + sway, y + 14, 34, c, 0.55);
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(x + sway, y + 14, 13, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(x + sway - 13, y + 8, 26, 3);
    ctx.fillRect(x + sway - 13, y + 18, 26, 3);
    ctx.fillStyle = '#2a1608';
    ctx.fillRect(x + sway - 4, y - 4, 8, 6);
  }
}

/** Rani, the young cook: teal headscarf, cream kebaya, brown sarong, apron. */
export function drawRani(ctx, x, y, facing, walking, t) {
  const bob = walking ? Math.sin(t * 14) * 3 : Math.sin(t * 2) * 1;
  const dir = facing < 0 ? -1 : 1;
  ctx.save();
  ctx.translate(x, y + bob * 0.4);
  ctx.scale(dir, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Sarong + legs.
  ctx.fillStyle = '#6b3a2a';
  ctx.beginPath();
  ctx.moveTo(-13, -52);
  ctx.lineTo(13, -52);
  ctx.lineTo(16, -2);
  ctx.lineTo(-16, -2);
  ctx.closePath();
  ctx.fill();
  // Apron.
  ctx.fillStyle = '#f3e6c8';
  ctx.beginPath();
  ctx.moveTo(-11, -96);
  ctx.lineTo(11, -96);
  ctx.lineTo(13, -52);
  ctx.lineTo(-13, -52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d94f30';
  ctx.fillRect(-11, -96, 22, 5);
  // Arms.
  ctx.strokeStyle = '#e8b48a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  const swing = walking ? Math.sin(t * 14) * 8 : 0;
  ctx.beginPath();
  ctx.moveTo(-10, -90);
  ctx.lineTo(-18, -62 + swing);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(10, -90);
  ctx.lineTo(18, -62 - swing);
  ctx.stroke();
  // Head + scarf.
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath();
  ctx.arc(0, -104, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2f8f83';
  ctx.beginPath();
  ctx.arc(0, -107, 15, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-14, -108);
  ctx.quadraticCurveTo(-20, -88, -12, -80);
  ctx.lineTo(-6, -96);
  ctx.closePath();
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.arc(6, -104, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Pak Darman: round, moustached, apron, arms crossed in worry. */
function drawDarman(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3226';
  rr(ctx, -20, -58, 40, 58, 8);
  ctx.fill();
  ctx.fillStyle = '#f3e6c8';
  rr(ctx, -16, -92, 32, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#8a5f3c';
  ctx.fillRect(-16, -92, 32, 6);
  ctx.strokeStyle = '#e8b48a';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -86);
  ctx.lineTo(2, -70);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, -86);
  ctx.lineTo(-2, -70);
  ctx.stroke();
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath();
  ctx.arc(0, -102, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.arc(0, -114, 14, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#3a2a22';
  ctx.beginPath();
  ctx.ellipse(0, -94, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.arc(-6, -104, 2, 0, Math.PI * 2);
  ctx.arc(6, -104, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Ibu Sari at her satay stall, waving a fan over charcoal smoke. */
function drawSari(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 28, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Stall counter + awning.
  ctx.fillStyle = '#7a4a26';
  rr(ctx, -78, -44, 156, 44, 6);
  ctx.fill();
  ctx.fillStyle = '#a86838';
  rr(ctx, -78, -44, 156, 10, 6);
  ctx.fill();
  // Awning stripes.
  for (let i = 0; i < 6; i += 1) {
    ctx.fillStyle = i % 2 ? '#e5534b' : '#f3e6c8';
    ctx.fillRect(-84 + i * 28, -118, 28, 26);
  }
  ctx.fillStyle = '#5e3418';
  ctx.fillRect(-88, -94, 176, 6);
  ctx.fillRect(-86, -92, 5, 50);
  ctx.fillRect(81, -92, 5, 50);
  // Skewers + smoke.
  ctx.strokeStyle = '#3a2a22';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i += 1) {
    const sx = -56 + i * 28;
    ctx.beginPath();
    ctx.moveTo(sx, -44);
    ctx.lineTo(sx + 8, -58);
    ctx.stroke();
    ctx.fillStyle = '#d98a3c';
    ctx.beginPath();
    ctx.arc(sx + 4, -52, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.25 + 0.1 * Math.sin(t * 1.7);
  ctx.fillStyle = '#cfd4dd';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(-30 + i * 30, -70 - ((t * 12 + i * 30) % 60), 10, 16, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Sari herself, behind the counter.
  ctx.fillStyle = '#c94f7c';
  rr(ctx, -16, -96, 32, 54, 10);
  ctx.fill();
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath();
  ctx.arc(0, -104, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a22';
  ctx.beginPath();
  ctx.arc(0, -112, 14, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath();
  ctx.arc(0, -116, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.arc(-5, -105, 2, 0, Math.PI * 2);
  ctx.arc(5, -105, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Kiki the macaque, up in the rambutan tree, key glinting in her paw. */
function drawKiki(ctx, x, y, t, hasKey) {
  ctx.save();
  ctx.translate(x, y);
  const sway = Math.sin(t * 1.2) * 2;
  ctx.rotate(sway * 0.01);
  // Tail.
  ctx.strokeStyle = '#8a6a4a';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, 8);
  ctx.quadraticCurveTo(-34, -6, -26, -26);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#9a7a58';
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9b48a';
  ctx.beginPath();
  ctx.ellipse(0, 6, 10, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head + ears.
  ctx.fillStyle = '#9a7a58';
  ctx.beginPath();
  ctx.arc(0, -26, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-13, -28, 5, 0, Math.PI * 2);
  ctx.arc(13, -28, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath();
  ctx.ellipse(0, -24, 9, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.arc(-4, -28, 2, 0, Math.PI * 2);
  ctx.arc(5, -28, 2, 0, Math.PI * 2);
  ctx.fill();
  // Key in paw, glinting.
  if (hasKey) {
    glow(ctx, 20, -6, 16, '#ffd94d', 0.7 + 0.3 * Math.sin(t * 3));
    ctx.strokeStyle = '#f2c94c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(20, -6, 6, 0, Math.PI * 2);
    ctx.moveTo(20, 0);
    ctx.lineTo(20, 10);
    ctx.moveTo(20, 6);
    ctx.lineTo(25, 6);
    ctx.stroke();
  }
  ctx.restore();
}

/** Pak Tua the fisherman, mending his net by lamplight. */
function drawFisherman(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Stool + net.
  ctx.fillStyle = '#5e3418';
  ctx.fillRect(-14, -26, 28, 8);
  ctx.fillRect(-10, -18, 5, 18);
  ctx.fillRect(5, -18, 5, 18);
  // Draped net, mended a hundred times: a small bag of mesh on a hoop.
  ctx.strokeStyle = '#c9b8a3';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(42, -20, 16, 12, 0.3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(28, -28);
  ctx.lineTo(56, -12);
  ctx.moveTo(56, -28);
  ctx.lineTo(28, -12);
  ctx.moveTo(42, -32);
  ctx.lineTo(42, -8);
  ctx.stroke();
  ctx.strokeStyle = '#8a6a4a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(42, -20, 16, 12, 0.3, 0, Math.PI * 2);
  ctx.stroke();
  // Body: striped shirt, sarong.
  ctx.fillStyle = '#3f6d8e';
  rr(ctx, -18, -84, 36, 60, 10);
  ctx.fill();
  ctx.fillStyle = '#f3e6c8';
  for (let i = 0; i < 3; i += 1) ctx.fillRect(-18, -76 + i * 16, 36, 5);
  ctx.fillStyle = '#6b3a2a';
  rr(ctx, -16, -28, 32, 28, 6);
  ctx.fill();
  // Head: white beard, conical hat.
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath();
  ctx.arc(0, -94, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.moveTo(-11, -90);
  ctx.quadraticCurveTo(0, -66, 11, -90);
  ctx.quadraticCurveTo(0, -82, -11, -90);
  ctx.fill();
  ctx.fillStyle = '#c9a44a';
  ctx.beginPath();
  ctx.moveTo(-18, -100);
  ctx.lineTo(18, -100);
  ctx.lineTo(0, -122);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.arc(-5, -96, 2, 0, Math.PI * 2);
  ctx.arc(5, -96, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function hotspotPos(id) {
  const h = HOTSPOTS.find((s) => s.id === id);
  return h ? { x: h.x, y: h.y, r: h.r } : { x: 0, y: 0, r: 40 };
}

function paintMarket(ctx, game, t) {
  nightSky(ctx, t, false);
  // Distant rooftops + string lights.
  ctx.fillStyle = '#241a33';
  for (let i = 0; i < 6; i += 1) {
    const x = i * 220 - 20;
    ctx.beginPath();
    ctx.moveTo(x, 300);
    ctx.lineTo(x + 110, 300);
    ctx.lineTo(x + 110, 380);
    ctx.lineTo(x, 380);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 10, 300);
    ctx.lineTo(x + 55, 252);
    ctx.lineTo(x + 120, 300);
    ctx.closePath();
    ctx.fill();
  }
  ground(ctx, '#2e2019', '#4a3423');
  // Rambutan tree, top right.
  const tree = hotspotPos('kiki');
  ctx.fillStyle = '#2c2417';
  ctx.fillRect(1062, 210, 16, 300);
  ctx.beginPath();
  ctx.moveTo(1070, 260);
  ctx.quadraticCurveTo(1000, 220, 960, 200);
  ctx.stroke();
  ctx.strokeStyle = '#2c2417';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(1070, 300);
  ctx.quadraticCurveTo(1120, 260, 1160, 230);
  ctx.stroke();
  ctx.fillStyle = '#2f5230';
  for (const [cx, cy, cr] of [[1070, 170, 62], [1010, 200, 48], [1130, 195, 50], [1070, 130, 44]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#c94f4f';
  for (const p of scatter('rambutan', 14, 21, 1010, 130, 1130, 210)) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  lanternString(ctx, 60, 96, 640, 90, t);
  lanternString(ctx, 660, 92, 1240, 100, t + 2);
  // Lantern post, left.
  const lp = hotspotPos('lantern');
  ctx.fillStyle = '#2c2417';
  ctx.fillRect(lp.x - 5, 250, 10, GROUND - 250);
  ctx.fillStyle = '#ff9d3c';
  glow(ctx, lp.x, 252, 46, '#ff9d3c', 0.6);
  ctx.beginPath();
  ctx.ellipse(lp.x, 252, 16, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1608';
  ctx.fillRect(lp.x - 6, 228, 12, 6);
  // Fireflies.
  for (const f of scatter('flies', 16, 99, 40, 330, 1240, 500)) {
    ctx.globalAlpha = 0.3 + 0.6 * Math.abs(Math.sin(t * 1.4 + f.p));
    ctx.fillStyle = '#ffe98a';
    ctx.beginPath();
    ctx.arc(f.x + Math.sin(t * 0.5 + f.p) * 12, f.y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // The chest, under the stall.
  const ch = hotspotPos('chest');
  ctx.fillStyle = '#5e3418';
  rr(ctx, ch.x - 42, ch.y - 34, 84, 52, 8);
  ctx.fill();
  ctx.fillStyle = '#7a4a26';
  rr(ctx, ch.x - 42, ch.y - 34, 84, 20, 8);
  ctx.fill();
  ctx.fillStyle = '#f2c94c';
  ctx.fillRect(ch.x - 5, ch.y - 34, 10, 30);
  ctx.beginPath();
  ctx.arc(ch.x, ch.y - 6, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1608';
  ctx.beginPath();
  ctx.arc(ch.x, ch.y - 6, 3, 0, Math.PI * 2);
  ctx.fill();
  if (game.flags.chestOpen) {
    ctx.fillStyle = '#2e2019';
    ctx.beginPath();
    ctx.moveTo(ch.x - 42, ch.y - 34);
    ctx.lineTo(ch.x - 52, ch.y - 62);
    ctx.lineTo(ch.x + 32, ch.y - 62);
    ctx.lineTo(ch.x + 42, ch.y - 34);
    ctx.closePath();
    ctx.fill();
    glow(ctx, ch.x, ch.y - 20, 30, '#ffd94d', 0.5);
  }
  drawDarman(ctx, hotspotPos('darman').x, GROUND, t);
  drawSari(ctx, hotspotPos('stall').x, GROUND, t);
  drawKiki(ctx, tree.x, tree.y, t, !game.flags.monkeyFed);
  // Exit signs.
  drawExitSign(ctx, 1242, 300, '→', 'Harbour');
  drawExitSign(ctx, 38, 300, '←', 'Warung');
}

function drawExitSign(ctx, x, y, arrow, word) {
  ctx.fillStyle = 'rgba(20,12,28,0.75)';
  rr(ctx, x - 30, y - 44, 60, 88, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  rr(ctx, x - 30, y - 44, 60, 88, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 26px ' + 'Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(arrow, x, y - 16);
  ctx.font = '11px ' + '"Trebuchet MS", sans-serif';
  ctx.fillText(word, x, y + 22);
}

function paintHarbour(ctx, game, t) {
  nightSky(ctx, t, false);
  // Sea.
  const sea = ctx.createLinearGradient(0, 330, 0, LAYOUT.sceneBottom);
  sea.addColorStop(0, '#1d3a52');
  sea.addColorStop(1, '#0e2233');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 330, W, LAYOUT.sceneBottom - 330);
  for (let i = 0; i < 8; i += 1) {
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const y = 350 + i * 22;
    for (let x = 0; x < W; x += 40) ctx.lineTo(x, y + Math.sin(t * 0.8 + x * 0.02 + i) * 3);
    ctx.stroke();
  }
  // Moon path on the water.
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath();
  ctx.ellipse(1150, 430, 130, 60, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // Lighthouse, far right.
  const lh = hotspotPos('lighthouse');
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.moveTo(lh.x - 22, 330);
  ctx.lineTo(lh.x - 14, lh.y - 40);
  ctx.lineTo(lh.x + 14, lh.y - 40);
  ctx.lineTo(lh.x + 22, 330);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c94f4f';
  ctx.fillRect(lh.x - 20, 300, 40, 16);
  ctx.fillRect(lh.x - 17, 258, 34, 14);
  ctx.fillStyle = '#2a1608';
  ctx.fillRect(lh.x - 12, lh.y - 58, 24, 20);
  const beam = 0.10 + 0.06 * Math.sin(t * 1.5);
  ctx.fillStyle = `rgba(255,240,180,${beam})`;
  ctx.beginPath();
  ctx.moveTo(lh.x, lh.y - 48);
  ctx.lineTo(lh.x - 420, lh.y - 130);
  ctx.lineTo(lh.x - 420, lh.y + 30);
  ctx.closePath();
  ctx.fill();
  glow(ctx, lh.x, lh.y - 48, 40, '#ffedb0', 0.6);
  // Pier (the ground) + boat.
  ground(ctx, '#2a2118', '#4a3826');
  ctx.fillStyle = '#5e4630';
  for (let i = 0; i < 14; i += 1) ctx.fillRect(60 + i * 86, GROUND - 34, 4, 34);
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(0, GROUND - 40, W, 10);
  const boat = hotspotPos('boat');
  ctx.fillStyle = '#7a4a26';
  ctx.beginPath();
  ctx.moveTo(boat.x - 90, boat.y - 20);
  ctx.lineTo(boat.x + 90, boat.y - 20);
  ctx.lineTo(boat.x + 60, boat.y + 18);
  ctx.lineTo(boat.x - 60, boat.y + 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3f6d8e';
  ctx.fillRect(boat.x - 90, boat.y - 20, 180, 8);
  ctx.fillStyle = '#2c2417';
  ctx.fillRect(boat.x - 4, boat.y - 84, 8, 66);
  ctx.fillStyle = '#f3e6c8';
  ctx.beginPath();
  ctx.moveTo(boat.x + 4, boat.y - 84);
  ctx.lineTo(boat.x + 4, boat.y - 26);
  ctx.lineTo(boat.x + 62, boat.y - 26);
  ctx.closePath();
  ctx.fill();
  // Glinting water under the pier.
  const w = hotspotPos('water');
  const glint = 0.5 + 0.5 * Math.sin(t * 2.4);
  glow(ctx, w.x, w.y - 6, 44 + glint * 14, '#bfe8ff', 0.55);
  ctx.fillStyle = '#e8f6ff';
  ctx.beginPath();
  ctx.moveTo(w.x - 26, w.y);
  ctx.lineTo(w.x, w.y - 22);
  ctx.lineTo(w.x + 26, w.y);
  ctx.lineTo(w.x, w.y + 6);
  ctx.closePath();
  ctx.fill();
  if (!game.flags.halfB) {
    ctx.strokeStyle = '#fdf6e3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w.x - 12, w.y - 4);
    ctx.lineTo(w.x + 12, w.y - 4);
    ctx.stroke();
  }
  drawFisherman(ctx, hotspotPos('fisherman').x, GROUND, t);
  // Cold noodles bowl by the fisherman.
  ctx.fillStyle = '#d9c9a0';
  ctx.beginPath();
  ctx.ellipse(400, GROUND - 2, 18, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a44a';
  ctx.beginPath();
  ctx.ellipse(400, GROUND - 5, 13, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  drawExitSign(ctx, 38, 300, '←', 'Market');
}

function paintKitchen(ctx, game, t) {
  // Warm interior: no night sky, dawn creeps through the window.
  const g = ctx.createLinearGradient(0, LAYOUT.sceneTop, 0, LAYOUT.sceneBottom);
  g.addColorStop(0, '#5e3418');
  g.addColorStop(1, '#3a2113');
  ctx.fillStyle = g;
  ctx.fillRect(0, LAYOUT.sceneTop, W, LAYOUT.sceneBottom - LAYOUT.sceneTop);
  // Wall tiles.
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let y = 90; y < 330; y += 44) ctx.fillRect(0, y, W, 2);
  // Dawn window.
  const win = hotspotPos('window');
  ctx.fillStyle = '#2a1608';
  rr(ctx, win.x - 46, win.y - 62, 92, 124, 8);
  ctx.fill();
  const wg = ctx.createLinearGradient(0, win.y - 54, 0, win.y + 54);
  wg.addColorStop(0, '#7a4a8e');
  wg.addColorStop(0.6, '#e88a5e');
  wg.addColorStop(1, '#ffd9a0');
  ctx.fillStyle = wg;
  rr(ctx, win.x - 38, win.y - 54, 76, 108, 6);
  ctx.fill();
  ctx.fillStyle = '#ffedbe';
  ctx.beginPath();
  ctx.arc(win.x + 8, win.y + 28, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2a1608';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(win.x, win.y - 54);
  ctx.lineTo(win.x, win.y + 54);
  ctx.moveTo(win.x - 38, win.y);
  ctx.lineTo(win.x + 38, win.y);
  ctx.stroke();
  // Recipe board.
  const bd = hotspotPos('board');
  ctx.fillStyle = '#2a1608';
  rr(ctx, bd.x - 78, bd.y - 66, 156, 132, 8);
  ctx.fill();
  ctx.fillStyle = '#3a2a22';
  rr(ctx, bd.x - 70, bd.y - 58, 140, 116, 6);
  ctx.fill();
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MENU HARI INI', bd.x, bd.y - 34);
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Soto Ayam — MISSING', bd.x, bd.y - 8);
  ctx.fillText('Nasi Goreng — habis', bd.x, bd.y + 14);
  ctx.fillText('Es Teh — habis', bd.x, bd.y + 36);
  // Spice shelf.
  const sh = hotspotPos('shelf');
  ctx.fillStyle = '#5e3418';
  ctx.fillRect(sh.x - 80, sh.y - 20, 160, 8);
  ctx.fillRect(sh.x - 80, sh.y + 24, 160, 8);
  const spices = ['#e8a13c', '#c9a44a', '#d94f30', '#7a9a4a', '#c94f7c', '#e8e0d0'];
  for (let i = 0; i < 6; i += 1) {
    const sx = sh.x - 66 + i * 27;
    ctx.fillStyle = spices[i];
    rr(ctx, sx, sh.y - 48, 20, 28, 4);
    ctx.fill();
    ctx.fillStyle = '#2a1608';
    ctx.fillRect(sx + 2, sh.y - 54, 16, 7);
  }
  for (let i = 0; i < 4; i += 1) {
    const sx = sh.x - 52 + i * 30;
    ctx.fillStyle = spices[(i + 2) % 6];
    rr(ctx, sx, sh.y - 4, 22, 28, 4);
    ctx.fill();
  }
  ground(ctx, '#2e2019', '#4a3423');
  // The great stove.
  const st = hotspotPos('stove');
  glow(ctx, st.x, st.y - 60, 120, '#ff9d3c', game.flags.cooking ? 0.7 : 0.35);
  ctx.fillStyle = '#241a2e';
  rr(ctx, st.x - 120, st.y - 96, 240, 110, 10);
  ctx.fill();
  ctx.fillStyle = '#3a2a3e';
  rr(ctx, st.x - 120, st.y - 96, 240, 18, 10);
  ctx.fill();
  // Cauldron.
  ctx.fillStyle = '#1d1426';
  ctx.beginPath();
  ctx.ellipse(st.x, st.y - 66, 74, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  const broth = ctx.createRadialGradient(st.x, st.y - 66, 4, st.x, st.y - 66, 66);
  broth.addColorStop(0, game.flags.cooking ? '#f2c94c' : '#8a6a3a');
  broth.addColorStop(1, '#5e3a1a');
  ctx.fillStyle = broth;
  ctx.beginPath();
  ctx.ellipse(st.x, st.y - 66, 66, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  if (game.flags.cooking) {
    ctx.globalAlpha = 0.4 + 0.2 * Math.sin(t * 3);
    ctx.fillStyle = '#fff6d8';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.ellipse(st.x - 40 + i * 20, st.y - 90 - ((t * 16 + i * 24) % 44), 8, 12, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // Fire under the cauldron.
  ctx.fillStyle = '#e5534b';
  ctx.beginPath();
  ctx.moveTo(st.x - 40, st.y + 12);
  ctx.quadraticCurveTo(st.x - 20, st.y - 26 - Math.sin(t * 6) * 6, st.x, st.y + 12);
  ctx.quadraticCurveTo(st.x + 20, st.y - 26 - Math.cos(t * 5) * 6, st.x + 40, st.y + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath();
  ctx.moveTo(st.x - 22, st.y + 12);
  ctx.quadraticCurveTo(st.x - 8, st.y - 12, st.x, st.y + 12);
  ctx.quadraticCurveTo(st.x + 8, st.y - 12, st.x + 22, st.y + 12);
  ctx.closePath();
  ctx.fill();
  // Hanging pots.
  ctx.strokeStyle = '#2a1608';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    const px = 480 + i * 40;
    ctx.beginPath();
    ctx.moveTo(px, 96);
    ctx.lineTo(px, 130);
    ctx.stroke();
    ctx.fillStyle = '#4a4a55';
    ctx.beginPath();
    ctx.arc(px, 146, 16, 0, Math.PI * 2);
    ctx.fill();
  }
  drawExitSign(ctx, 38, 300, '←', 'Market');
}

/** Paint the current scene (background, props, NPCs, Rani). */
export function paintScene(ctx, game, t) {
  if (game.scene === 'market') paintMarket(ctx, game, t);
  else if (game.scene === 'harbour') paintHarbour(ctx, game, t);
  else paintKitchen(ctx, game, t);
  if (!game.won) drawRani(ctx, game.rani.x, GROUND, game.rani.facing, game.rani.walking, t);
}

/** Inventory icons, drawn as small vector pictures. */
export function drawItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  const u = s / 48;
  ctx.scale(u, u);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (id === 'banana') {
    ctx.strokeStyle = '#f2c94c';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-14, -14);
    ctx.quadraticCurveTo(2, 16, 16, -10);
    ctx.stroke();
    ctx.strokeStyle = '#8a6a2a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-14, -14);
    ctx.lineTo(-18, -20);
    ctx.stroke();
  } else if (id === 'key') {
    ctx.strokeStyle = '#f2c94c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-8, -6, 9, 0, Math.PI * 2);
    ctx.moveTo(0, -2);
    ctx.lineTo(16, 12);
    ctx.moveTo(10, 6);
    ctx.lineTo(14, 2);
    ctx.moveTo(14, 10);
    ctx.lineTo(18, 6);
    ctx.stroke();
  } else if (id === 'chilli') {
    ctx.strokeStyle = '#e5534b';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-12, -12);
    ctx.quadraticCurveTo(14, 2, 12, 16);
    ctx.stroke();
    ctx.strokeStyle = '#7a9a4a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-12, -12);
    ctx.quadraticCurveTo(-18, -20, -8, -20);
    ctx.stroke();
    ctx.fillStyle = '#e5534b';
    ctx.beginPath();
    ctx.arc(12, 16, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'net') {
    // A hand net: wooden handle, round hoop, mesh bag.
    ctx.strokeStyle = '#8a6a4a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-18, 18);
    ctx.lineTo(2, -2);
    ctx.stroke();
    ctx.strokeStyle = '#c9b8a3';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(8, -8, 13, 10, 0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(8 + i * 8, -18);
      ctx.lineTo(8 + i * 4, 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(8 - 8, -8 + i * 6);
      ctx.lineTo(8 + 10, -8 + i * 6);
      ctx.stroke();
    }
  } else if (id === 'halfA' || id === 'halfB') {
    ctx.fillStyle = '#fdf6e3';
    ctx.beginPath();
    ctx.moveTo(-14, -18);
    ctx.lineTo(14, -18);
    ctx.lineTo(14, 18);
    ctx.lineTo(-14, 18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-10, -10 + i * 8);
      ctx.lineTo(10, -10 + i * 8);
      ctx.stroke();
    }
    if (id === 'halfB') {
      ctx.fillStyle = 'rgba(63,109,142,0.4)';
      ctx.beginPath();
      ctx.arc(6, 10, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'recipe') {
    ctx.fillStyle = '#fdf6e3';
    ctx.beginPath();
    ctx.moveTo(-14, -18);
    ctx.lineTo(14, -18);
    ctx.lineTo(14, 18);
    ctx.lineTo(-14, 18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c94f4f';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-10, -12);
    ctx.lineTo(10, -12);
    ctx.stroke();
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-10, -4 + i * 8);
      ctx.lineTo(10, -4 + i * 8);
      ctx.stroke();
    }
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath();
    ctx.arc(8, 12, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
