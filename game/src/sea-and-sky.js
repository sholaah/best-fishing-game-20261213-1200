// The night itself: sky, moon, harbour lights, teal sea, the stilt
// platform with its hut and hanging lantern, and the fisher's silhouette.
// Everything is drawn from gradients and shapes — no image files.

import { paletteAt, nightProgress } from './night-clock.js';
import { clamp } from './random.js';

export const VIEW = { w: 1280, h: 720, waterY: 438, deckY: 478, deckX0: 408, deckX1: 872 };
export const FISHER_X = 742;
export const LANTERN = { x: 796, y: 292 };

// Deterministic starfield and wave sparkle so frames never shimmer randomly.
const STARS = Array.from({ length: 170 }, (_, i) => {
  const a = Math.sin(i * 127.1) * 43758.5453;
  const b = Math.sin(i * 311.7) * 12543.123;
  return { x: (a - Math.floor(a)) * VIEW.w, y: (b - Math.floor(b)) * 360, r: 0.6 + ((i * 7) % 10) / 7, tw: i * 0.7 };
});
const SPARKLES = Array.from({ length: 130 }, (_, i) => {
  const a = Math.sin(i * 74.7) * 24634.63;
  const b = Math.sin(i * 191.3) * 9871.4;
  return { x: (a - Math.floor(a)) * VIEW.w, y: VIEW.waterY + 8 + (b - Math.floor(b)) * 260, len: 6 + (i % 5) * 5, ph: i * 1.3 };
});

export function drawSkyAndSea(ctx, minutes, time) {
  const pal = paletteAt(minutes);
  const prog = nightProgress(minutes);

  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.waterY);
  sky.addColorStop(0, pal.skyTop);
  sky.addColorStop(1, pal.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.w, VIEW.waterY);

  // Stars fade as dawn comes.
  const starAlpha = clamp(pal.darkness, 0, 1) * 0.9;
  if (starAlpha > 0.03) {
    for (const s of STARS) {
      ctx.globalAlpha = starAlpha * (0.55 + 0.45 * Math.sin(time * 1.6 + s.tw));
      ctx.fillStyle = '#eaf2ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Moon travelling the sky, with halo.
  const moonX = 180 + prog * 820;
  const moonY = 300 - Math.sin(prog * Math.PI) * 205;
  const halo = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 130);
  halo.addColorStop(0, 'rgba(240,246,255,0.35)');
  halo.addColorStop(1, 'rgba(240,246,255,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(moonX - 130, moonY - 130, 260, 260);
  ctx.fillStyle = '#f2f5e8';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180,190,200,0.5)';
  for (const [cx, cy, cr] of [[-8, -4, 6], [9, 7, 4.5], [3, -12, 3.5]]) {
    ctx.beginPath();
    ctx.arc(moonX + cx, moonY + cy, cr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Thin cloud bands drifting.
  ctx.fillStyle = 'rgba(16,28,52,0.35)';
  for (let i = 0; i < 4; i++) {
    const cx = ((time * (4 + i * 2) + i * 380) % (VIEW.w + 420)) - 210;
    const cy = 70 + i * 62;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 190, 15 + i * 3, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 90, cy + 8, 130, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant headland and harbour lights on the left horizon.
  ctx.fillStyle = 'rgba(10,22,38,0.85)';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterY);
  ctx.quadraticCurveTo(90, VIEW.waterY - 58, 210, VIEW.waterY - 34);
  ctx.quadraticCurveTo(300, VIEW.waterY - 18, 360, VIEW.waterY);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 26; i++) {
    const lx = 18 + ((i * 53) % 300);
    const ly = VIEW.waterY - 6 - ((i * 29) % 26);
    ctx.globalAlpha = 0.55 + 0.45 * Math.sin(time * 2 + i * 1.7);
    ctx.fillStyle = i % 4 === 0 ? '#ffd9a0' : '#ffb36b';
    ctx.fillRect(lx, ly, 2.4, 2.4);
    ctx.globalAlpha = 0.16;
    ctx.fillRect(lx, VIEW.waterY + 3 + (i % 5) * 4, 2.4, 12 + (i % 4) * 7);
  }
  ctx.globalAlpha = 1;

  // A rival bagan far to the right, Darto's lantern a small warm dot.
  drawFarBagan(ctx, 1135, VIEW.waterY, time);

  // Sea.
  const sea = ctx.createLinearGradient(0, VIEW.waterY, 0, VIEW.h);
  sea.addColorStop(0, pal.sea);
  sea.addColorStop(1, '#051e2a');
  ctx.fillStyle = sea;
  ctx.fillRect(0, VIEW.waterY, VIEW.w, VIEW.h - VIEW.waterY);

  // Moon glitter path.
  ctx.fillStyle = 'rgba(220,235,255,0.20)';
  for (let i = 0; i < 34; i++) {
    const yy = VIEW.waterY + 6 + i * 7.5;
    const spread = 14 + i * 3.4;
    const xx = moonX + Math.sin(time * 1.3 + i * 2.2) * spread * 0.55;
    ctx.globalAlpha = 0.05 + 0.13 * (1 - i / 34);
    ctx.fillRect(xx - spread / 2, yy, spread, 2);
  }
  ctx.globalAlpha = 1;

  // Wave sparkles.
  ctx.strokeStyle = 'rgba(190,225,235,0.35)';
  ctx.lineWidth = 1.4;
  for (const s of SPARKLES) {
    const a = 0.10 + 0.22 * (0.5 + 0.5 * Math.sin(time * 1.8 + s.ph));
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y + Math.sin(time + s.ph) * 1.6);
    ctx.lineTo(s.x + s.len, s.y + Math.sin(time + s.ph) * 1.6);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  return pal;
}

function drawFarBagan(ctx, x, waterY, time) {
  ctx.strokeStyle = 'rgba(8,18,30,0.9)';
  ctx.lineWidth = 3;
  for (const dx of [-26, 26]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, waterY - 44);
    ctx.lineTo(x + dx * 1.25, waterY + 26);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(8,18,30,0.95)';
  ctx.fillRect(x - 42, waterY - 52, 84, 7);
  ctx.beginPath();
  ctx.moveTo(x - 30, waterY - 52);
  ctx.lineTo(x, waterY - 84);
  ctx.lineTo(x + 30, waterY - 52);
  ctx.closePath();
  ctx.fill();
  const flicker = 0.8 + 0.2 * Math.sin(time * 7.3);
  const glow = ctx.createRadialGradient(x + 30, waterY - 62, 2, x + 30, waterY - 62, 44);
  glow.addColorStop(0, `rgba(255,190,110,${0.75 * flicker})`);
  glow.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 16, waterY - 108, 92, 92);
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath();
  ctx.arc(x + 30, waterY - 62, 3.2, 0, Math.PI * 2);
  ctx.fill();
}

// The lantern's cone of light on the water — the heart of the bagan.
export function drawLanternLight(ctx, radiusLevel, time) {
  const r = 150 + radiusLevel * 85;
  const flicker = 0.92 + 0.08 * Math.sin(time * 9.1) * Math.sin(time * 3.7);
  // Cone in the air.
  const cone = ctx.createLinearGradient(0, LANTERN.y, 0, VIEW.waterY + 40);
  cone.addColorStop(0, `rgba(255,196,110,${0.20 * flicker})`);
  cone.addColorStop(1, 'rgba(255,196,110,0.015)');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(LANTERN.x, LANTERN.y);
  ctx.lineTo(LANTERN.x - r * 0.95, VIEW.waterY + 46);
  ctx.lineTo(LANTERN.x + r * 0.95, VIEW.waterY + 46);
  ctx.closePath();
  ctx.fill();
  // Pool of light on the water.
  const pool = ctx.createRadialGradient(LANTERN.x, VIEW.waterY + 42, 10, LANTERN.x, VIEW.waterY + 42, r);
  pool.addColorStop(0, `rgba(255,205,130,${0.42 * flicker})`);
  pool.addColorStop(0.6, `rgba(255,180,100,${0.16 * flicker})`);
  pool.addColorStop(1, 'rgba(255,180,100,0)');
  ctx.save();
  ctx.translate(LANTERN.x, VIEW.waterY + 42);
  ctx.scale(1, 0.34);
  ctx.translate(-LANTERN.x, -(VIEW.waterY + 42));
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.arc(LANTERN.x, VIEW.waterY + 42, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Shimmering reflection column.
  ctx.fillStyle = '#ffcf8e';
  for (let i = 0; i < 26; i++) {
    const yy = VIEW.waterY + 12 + i * 8.6;
    const spread = 10 + i * 4.6;
    const xx = LANTERN.x + Math.sin(time * 2.2 + i * 1.9) * spread * 0.4;
    ctx.globalAlpha = (0.20 - i * 0.006) * flicker;
    ctx.fillRect(xx - spread / 2, yy, spread, 2.4);
  }
  ctx.globalAlpha = 1;
}

// Fish shadows circling in the lantern light, drawn under the surface.
export function drawFishShadows(ctx, time, count = 7) {
  ctx.fillStyle = 'rgba(6,26,34,0.55)';
  for (let i = 0; i < count; i++) {
    const speed = 0.14 + (i % 3) * 0.05;
    const ang = time * speed + i * 2.4;
    const rx = 90 + (i % 4) * 46;
    const x = LANTERN.x + Math.cos(ang) * rx;
    const y = VIEW.waterY + 34 + Math.sin(ang) * 30 + (i % 3) * 16;
    const dir = Math.cos(ang + 0.1) > Math.cos(ang) ? 1 : -1;
    const len = 26 + (i % 3) * 12;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 0.42);
    ctx.beginPath();
    ctx.moveTo(len / 2, 0);
    ctx.quadraticCurveTo(0, -len * 0.24, -len / 2, 0);
    ctx.quadraticCurveTo(0, len * 0.24, len / 2, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-len / 2, 0);
    ctx.lineTo(-len / 2 - len * 0.24, -len * 0.2);
    ctx.lineTo(-len / 2 - len * 0.24, len * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

// Platform, hut, stilts, props. The fisher and rod are drawn separately so
// the rod can bend with the fight.
export function drawPlatform(ctx, time) {
  const { deckY, deckX0, deckX1, waterY } = VIEW;
  // Stilts with cross braces, reflections in the water.
  ctx.strokeStyle = '#2c2016';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  const stilts = [deckX0 + 26, deckX0 + 150, 640, 762, deckX1 - 24];
  for (const sx of stilts) {
    ctx.beginPath();
    ctx.moveTo(sx, deckY);
    ctx.lineTo(sx - 8, waterY + 150);
    ctx.stroke();
  }
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#241a10';
  for (let i = 0; i < stilts.length - 1; i++) {
    ctx.beginPath();
    ctx.moveTo(stilts[i], deckY + 66);
    ctx.lineTo(stilts[i + 1] - 6, deckY + 130);
    ctx.moveTo(stilts[i + 1], deckY + 66);
    ctx.lineTo(stilts[i] - 4, deckY + 130);
    ctx.stroke();
  }
  // Deck planks.
  ctx.fillStyle = '#4a3620';
  ctx.fillRect(deckX0, deckY, deckX1 - deckX0, 14);
  ctx.fillStyle = '#5d452a';
  ctx.fillRect(deckX0, deckY, deckX1 - deckX0, 5);
  ctx.strokeStyle = 'rgba(20,12,6,0.55)';
  ctx.lineWidth = 1.6;
  for (let x = deckX0 + 34; x < deckX1; x += 34) {
    ctx.beginPath();
    ctx.moveTo(x, deckY + 1);
    ctx.lineTo(x, deckY + 13);
    ctx.stroke();
  }
  // Hut with thatch roof and a warm window.
  const hutX = deckX0 + 26, hutW = 168, hutTop = deckY - 118;
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(hutX, hutTop + 34, hutW, deckY - hutTop - 34);
  ctx.fillStyle = '#2e2012';
  for (let x = hutX + 12; x < hutX + hutW; x += 18) ctx.fillRect(x, hutTop + 34, 3, deckY - hutTop - 34);
  ctx.fillStyle = '#6b5326'; // thatch
  ctx.beginPath();
  ctx.moveTo(hutX - 22, hutTop + 40);
  ctx.lineTo(hutX + hutW / 2, hutTop - 26);
  ctx.lineTo(hutX + hutW + 22, hutTop + 40);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(46,34,14,0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const fx = hutX - 14 + i * 24;
    ctx.beginPath();
    ctx.moveTo(hutX + hutW / 2, hutTop - 22);
    ctx.lineTo(fx, hutTop + 38);
    ctx.stroke();
  }
  const winGlow = 0.85 + 0.15 * Math.sin(time * 5.3);
  ctx.fillStyle = `rgba(255,190,105,${winGlow})`;
  ctx.fillRect(hutX + 26, hutTop + 58, 40, 34);
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 3;
  ctx.strokeRect(hutX + 26, hutTop + 58, 40, 34);
  ctx.beginPath();
  ctx.moveTo(hutX + 46, hutTop + 58);
  ctx.lineTo(hutX + 46, hutTop + 92);
  ctx.stroke();
  ctx.fillStyle = '#1e150c'; // door
  ctx.fillRect(hutX + 96, hutTop + 62, 42, deckY - hutTop - 62);
  // Crates, bucket, coiled rope, hanging net.
  ctx.fillStyle = '#54401f';
  ctx.fillRect(deckX1 - 128, deckY - 34, 44, 34);
  ctx.fillRect(deckX1 - 118, deckY - 62, 34, 28);
  ctx.strokeStyle = 'rgba(24,16,8,0.8)';
  ctx.lineWidth = 2;
  ctx.strokeRect(deckX1 - 128, deckY - 34, 44, 34);
  ctx.strokeRect(deckX1 - 118, deckY - 62, 34, 28);
  ctx.fillStyle = '#7a4a2e';
  ctx.beginPath();
  ctx.moveTo(648, deckY);
  ctx.lineTo(654, deckY - 30);
  ctx.lineTo(686, deckY - 30);
  ctx.lineTo(692, deckY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9b18a';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(706, deckY - 4 - i * 5, 20 - i * 3, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Lantern pole and the lantern itself.
  ctx.strokeStyle = '#332412';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(LANTERN.x + 44, deckY);
  ctx.lineTo(LANTERN.x + 44, LANTERN.y - 34);
  ctx.lineTo(LANTERN.x, LANTERN.y - 34);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(LANTERN.x, LANTERN.y - 34);
  ctx.lineTo(LANTERN.x, LANTERN.y - 16);
  ctx.stroke();
  const flicker = 0.92 + 0.08 * Math.sin(time * 9.1) * Math.sin(time * 3.7);
  const lampGlow = ctx.createRadialGradient(LANTERN.x, LANTERN.y, 4, LANTERN.x, LANTERN.y, 92);
  lampGlow.addColorStop(0, `rgba(255,214,150,${0.85 * flicker})`);
  lampGlow.addColorStop(0.35, `rgba(255,180,100,${0.30 * flicker})`);
  lampGlow.addColorStop(1, 'rgba(255,180,100,0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(LANTERN.x - 92, LANTERN.y - 92, 184, 184);
  ctx.fillStyle = '#2a1c0e';
  ctx.fillRect(LANTERN.x - 13, LANTERN.y - 18, 26, 6);
  ctx.fillRect(LANTERN.x - 11, LANTERN.y + 14, 22, 5);
  ctx.fillStyle = `rgba(255,226,170,${flicker})`;
  ctx.beginPath();
  ctx.ellipse(LANTERN.x, LANTERN.y, 10, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(42,28,14,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(LANTERN.x, LANTERN.y, 12, 16, 0, 0, Math.PI * 2);
  ctx.stroke();
}

// The fisher: silhouette with cap, shirt accent, and a rod that bends.
// Returns the rod tip position so the line can be drawn from it.
export function drawFisher(ctx, { facing = 1, rodBend = 0, pose = 'idle', time = 0, holdFish = null }) {
  const x = FISHER_X, deckY = VIEW.deckY;
  const bob = Math.sin(time * 1.4) * 1.2;
  ctx.save();
  ctx.translate(x, deckY + bob * 0.3);
  ctx.scale(facing, 1);
  // Legs and torso.
  ctx.strokeStyle = '#1c2733';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.lineTo(-13, 0);
  ctx.moveTo(0, -52);
  ctx.lineTo(15, 0);
  ctx.stroke();
  ctx.strokeStyle = '#2e5e6e'; // shirt
  ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.lineTo(4, -104);
  ctx.stroke();
  // Head with cap.
  ctx.fillStyle = '#c98d64';
  ctx.beginPath();
  ctx.arc(7, -122, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8c3b2e';
  ctx.beginPath();
  ctx.arc(7, -127, 13.5, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(7, -130, 24, 5);
  // Arms to the rod grip (or holding a fish up).
  const gripX = 34, gripY = -88;
  ctx.strokeStyle = '#c98d64';
  ctx.lineWidth = 8;
  if (pose === 'hold' && holdFish) {
    ctx.beginPath();
    ctx.moveTo(4, -100);
    ctx.lineTo(38, -128);
    ctx.moveTo(4, -96);
    ctx.lineTo(30, -74);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(4, -100);
    ctx.lineTo(gripX, gripY);
    ctx.moveTo(4, -94);
    ctx.lineTo(gripX - 14, gripY + 12);
    ctx.stroke();
  }
  ctx.restore();

  // Rod: quadratic curve, tip pulled down by bend.
  const baseX = x + facing * gripX, baseY = deckY - 88 + bob * 0.3;
  const rodLen = 218;
  const tipX = baseX + facing * rodLen * (0.82 - rodBend * 0.30);
  const tipY = baseY - rodLen * (0.52 - rodBend * 0.55) + rodBend * 66;
  const ctrlX = baseX + facing * rodLen * 0.52;
  const ctrlY = baseY - rodLen * 0.62 + rodBend * 26;
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(baseX - facing * 26, baseY + 14);
  ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(120,90,50,0.8)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(baseX - facing * 26, baseY + 13);
  ctx.quadraticCurveTo(ctrlX, ctrlY - 1, tipX, tipY - 1);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#3a3f45';
  ctx.beginPath();
  ctx.arc(baseX + facing * 4, baseY + 12, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a44a';
  ctx.beginPath();
  ctx.arc(baseX + facing * 4, baseY + 12, 3.4, 0, Math.PI * 2);
  ctx.fill();
  return { tipX, tipY, gripX: baseX, gripY: baseY };
}
