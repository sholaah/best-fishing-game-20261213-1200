// Everything drawn over the sea: HUD counters, spot markers, the line and
// bobber, the fighting fish, tension meter, and the panels (shop, log book,
// quests, catch banner, title, dawn market). Interface hugs the edges so
// the water stays the picture.

import { VIEW, LANTERN } from './sea-and-sky.js';
import { drawFish, SPECIES_BY_ID } from './species-catalogue.js';
import { SPOTS } from './fishing-spots.js';
import { BAITS, GEAR_SHELVES, formatRupiah, gearStats } from './gear-shop.js';
import { logRows, holdSummary } from './catch-log.js';
import { CHARACTERS, QUESTS, questProgress } from './quests.js';
import { earnedFeats } from './feats.js';
import { flatStats } from './game-state.js';
import { formatClock, nightPhaseName, tideLabel } from './night-clock.js';
import { tensionBand } from './fight-engine.js';
import { clamp } from './random.js';

const INK = '#f3ead8';
const DIM = 'rgba(243,234,216,0.72)';
const PANEL = 'rgba(8,24,36,0.88)';
const GOLD = '#ffc37a';

export function panel(ctx, x, y, w, h, r = 14) {
  ctx.fillStyle = PANEL;
  ctx.strokeStyle = 'rgba(255,195,122,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.stroke();
}

function text(ctx, str, x, y, { size = 16, color = INK, align = 'left', weight = 600, font = 'system-ui, sans-serif' } = {}) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function button(ctx, ui, id, x, y, w, h, label, opts = {}) {
  const hover = ui.mouseX >= x && ui.mouseX <= x + w && ui.mouseY >= y && ui.mouseY <= y + h;
  ctx.fillStyle = opts.active ? 'rgba(255,170,80,0.92)' : hover ? 'rgba(38,72,92,0.95)' : 'rgba(16,42,58,0.88)';
  ctx.strokeStyle = opts.active ? '#ffe0a3' : 'rgba(255,195,122,0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 9);
  ctx.fill();
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, {
    size: opts.size || 15, align: 'center', color: opts.active ? '#2a1a08' : INK, weight: 700,
  });
  ui.buttons.push({ id, x, y, w, h });
  return hover;
}

// Top bar: clock, tide, money, and the counted catch.
export function drawHud(ctx, state, ui) {
  const hold = holdSummary(state.hold, true);
  panel(ctx, 16, 14, 470, 58);
  text(ctx, formatClock(state.minutes), 36, 36, { size: 30, weight: 800 });
  text(ctx, `${nightPhaseName(state.minutes)} · ${tideLabel(state.minutes, state.tidePhase)}`, 36, 60, { size: 13.5, color: DIM });
  text(ctx, `Malam ke-${state.nightNumber}`, 196, 36, { size: 15, color: GOLD });
  text(ctx, `Target ${formatRupiah(state.quota)}`, 196, 60, { size: 13.5, color: DIM });

  panel(ctx, VIEW.w - 486, 14, 470, 58);
  text(ctx, formatRupiah(state.money), VIEW.w - 36, 36, { size: 24, weight: 800, align: 'right', color: GOLD });
  text(ctx, `Tangkapan: ${hold.count} ekor · ${hold.kg.toFixed(1)} kg · ≈ ${formatRupiah(hold.value)}`,
    VIEW.w - 36, 60, { size: 14.5, align: 'right' });

  // Toasts under the top-left panel.
  let ty = 92;
  for (const t of state.toasts) {
    const age = (performance.now() - t.born) / 1000;
    if (age > 4.5) continue;
    ctx.globalAlpha = clamp(4.5 - age, 0, 1);
    panel(ctx, 16, ty, 430, 34, 9);
    text(ctx, t.text, 32, ty + 18, { size: 14.5 });
    ctx.globalAlpha = 1;
    ty += 42;
  }
}

// Bottom-left controls: spot, bait, depth, shop/log/quest buttons.
export function drawControls(ctx, state, ui) {
  const y = VIEW.h - 96;
  panel(ctx, 16, y, 560, 82);
  text(ctx, 'SPOT', 34, y + 20, { size: 12, color: DIM, weight: 800 });
  SPOTS.forEach((spot, i) => {
    const locked = spot.locked && !state.unlockedSpots.includes(spot.id);
    button(ctx, ui, `spot:${spot.id}`, 34 + i * 106, y + 34, 98, 36,
      locked ? `🔒 ${spot.name}` : spot.name,
      { active: state.spotId === spot.id, size: 13.5 });
  });
  const bait = BAITS.find((b) => b.id === state.bait);
  const stock = state.baitStock[state.bait] || 0;
  panel(ctx, VIEW.w - 436, y, 420, 82);
  text(ctx, 'UMPAN (B)', VIEW.w - 418, y + 20, { size: 12, color: DIM, weight: 800 });
  button(ctx, ui, 'bait', VIEW.w - 418, y + 34, 196, 36, `${bait.name} ×${stock}`, { size: 14 });
  text(ctx, 'KEDALAMAN (W/S)', VIEW.w - 206, y + 20, { size: 12, color: DIM, weight: 800 });
  // Depth meter: surface to bottom.
  const dx = VIEW.w - 206, dy = y + 34, dw = 110;
  ctx.fillStyle = 'rgba(20,60,80,0.9)';
  ctx.beginPath();
  ctx.roundRect(dx, dy, dw, 36, 8);
  ctx.fill();
  const depthY = dy + 6 + state.depth * 24;
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(dx + dw / 2, depthY, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(243,234,216,0.5)';
  ctx.beginPath();
  ctx.moveTo(dx + dw / 2, dy + 2);
  ctx.lineTo(dx + dw / 2, depthY);
  ctx.stroke();
  text(ctx, state.depth < 0.33 ? 'permukaan' : state.depth < 0.66 ? 'tengah' : 'dasar',
    dx + dw + 8, dy + 18, { size: 13, color: DIM });

  // Side buttons.
  button(ctx, ui, 'shop', 16, 150, 118, 40, '🛖 Toko');
  button(ctx, ui, 'log', 16, 198, 118, 40, '📖 Buku Ikan');
  button(ctx, ui, 'quests', 16, 246, 118, 40, '💬 Warga');
  button(ctx, ui, 'sell', 16, 294, 118, 40, '💰 Jual Ikan');
}

// Spot markers floating on the water.
export function drawSpotMarkers(ctx, state, time) {
  for (const spot of SPOTS) {
    const x = spot.x * VIEW.w;
    const active = state.spotId === spot.id;
    const locked = spot.locked && !state.unlockedSpots.includes(spot.id);
    const bobY = VIEW.waterY + 16 + Math.sin(time * 1.7 + spot.x * 9) * 3;
    ctx.globalAlpha = locked ? 0.45 : active ? 1 : 0.62;
    ctx.strokeStyle = active ? GOLD : 'rgba(190,225,235,0.8)';
    ctx.lineWidth = active ? 2.6 : 1.6;
    ctx.beginPath();
    ctx.ellipse(x, bobY, active ? 34 : 24, active ? 9 : 6.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    if (active) {
      ctx.beginPath();
      ctx.ellipse(x, bobY, 34 + Math.sin(time * 3) * 5, 9 + Math.sin(time * 3) * 1.6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    text(ctx, locked ? `🔒 ${spot.name}` : spot.name, x, bobY + 26,
      { size: 13.5, align: 'center', color: active ? GOLD : INK, weight: 700 });
    ctx.globalAlpha = 1;
  }
}

// The line from rod tip to bobber/fish, sagging when slack, taut and
// colour-shifting under tension.
export function drawLine(ctx, tip, end, tension = 0.2) {
  const band = tensionBand(tension);
  ctx.strokeStyle = band === 'danger' ? '#ff7a5c' : band === 'warning' ? '#ffd08a' : 'rgba(240,246,250,0.85)';
  ctx.lineWidth = band === 'danger' ? 2.4 : 1.7;
  const sag = (1 - clamp(tension, 0, 1)) * 46;
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  ctx.quadraticCurveTo((tip.tipX + end.x) / 2, Math.max(tip.tipY, end.y) + sag, end.x, end.y);
  ctx.stroke();
}

export function drawBobber(ctx, x, y, signal, time) {
  const dip = signal === 'bite' ? 9 : signal === 'nibble' ? 3.5 + Math.sin(time * 22) * 1.6 : Math.sin(time * 2.1) * 2;
  ctx.strokeStyle = 'rgba(220,240,245,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(x, VIEW.waterY + 3, 15 + dip, 4, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (signal === 'bite') {
    ctx.strokeStyle = 'rgba(255,210,140,0.9)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(x, VIEW.waterY + 3, 30 + Math.sin(time * 10) * 5, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    text(ctx, '!', x, y - 44, { size: 40, align: 'center', color: GOLD, weight: 900 });
  }
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.arc(x, y + dip, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c23b2a';
  ctx.beginPath();
  ctx.arc(x, y + dip, 7, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a2015';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + dip - 7);
  ctx.lineTo(x, y + dip - 17);
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(x, y + dip - 19, 3.4, 0, Math.PI * 2);
  ctx.fill();
}

// Splash particles and rings.
export function drawParticles(ctx, particles) {
  for (const p of particles) {
    if (p.kind === 'ring') {
      ctx.globalAlpha = clamp(p.life, 0, 1) * 0.7;
      ctx.strokeStyle = '#cfe8ee';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.r, p.r * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.globalAlpha = clamp(p.life, 0, 1);
      ctx.fillStyle = p.color || '#dff2f5';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

// The fight: fish at the surface, tension meter, surge telegraph.
export function drawFight(ctx, fight, fishPos, time) {
  const sp = fight.species;
  const len = clamp(56 + fight.kg * 16, 60, 210);
  ctx.save();
  ctx.translate(fishPos.x, fishPos.y);
  drawFish(ctx, sp, len, { bend: Math.sin(time * 9) * 0.5, flip: fishPos.x > LANTERN.x });
  ctx.restore();

  // Tension meter, top centre, impossible to miss.
  const mx = VIEW.w / 2 - 190, my = 108, mw = 380, mh = 26;
  panel(ctx, mx - 14, my - 34, mw + 28, mh + 52);
  text(ctx, `${sp.name} · ${fight.kg.toFixed(1)} kg`, VIEW.w / 2, my - 16,
    { size: 17, align: 'center', weight: 800, color: sp.legendary ? GOLD : INK });
  const grad = ctx.createLinearGradient(mx, 0, mx + mw, 0);
  grad.addColorStop(0, '#7fb6c9');
  grad.addColorStop(0.3, '#58c98a');
  grad.addColorStop(0.68, '#ffc37a');
  grad.addColorStop(0.88, '#ff8a5c');
  grad.addColorStop(1, '#e83a2a');
  ctx.fillStyle = 'rgba(10,26,38,0.9)';
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 8);
  ctx.fill();
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw * clamp(fight.tension, 0, 1), mh, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(243,234,216,0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 8);
  ctx.stroke();
  // Green band markers.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(mx + mw * 0.3, my - 3, 2, mh + 6);
  ctx.fillRect(mx + mw * 0.68, my - 3, 2, mh + 6);
  text(ctx, 'TEGANGAN SENAR', mx, my + mh + 14, { size: 11.5, color: DIM, weight: 800 });
  const band = tensionBand(fight.tension);
  text(ctx, band === 'danger' ? 'LEPASKAN! SENAR MAU PUTUS' : band === 'warning' ? 'hati-hati…' :
    band === 'slack' ? 'terlalu kendur — gulung!' : 'di zona hijau — tahan!',
    mx + mw, my + mh + 14, { size: 13.5, align: 'right', weight: 800,
      color: band === 'danger' ? '#ff8a6a' : band === 'green' ? '#7fe0a8' : GOLD });

  // Fish stamina + line distance.
  const sy = my + mh + 30;
  text(ctx, `Tenaga ikan`, mx, sy + 6, { size: 12, color: DIM });
  ctx.fillStyle = 'rgba(10,26,38,0.9)';
  ctx.beginPath();
  ctx.roundRect(mx + 92, sy, 180, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#e8835a';
  ctx.beginPath();
  ctx.roundRect(mx + 92, sy, 180 * clamp(fight.stamina / fight.maxStamina, 0, 1), 12, 6);
  ctx.fill();
  text(ctx, `Senar ${fight.distance.toFixed(0)} m`, mx + mw, sy + 6, { size: 13, align: 'right' });

  // Surge telegraph: arrow showing which way it will run.
  if (fight.surgeWarn > 0 || fight.surge !== 0) {
    const dir = fight.surge !== 0 ? fight.surge : fight.surgeDir;
    const ax = fishPos.x + dir * 90;
    const ay = fishPos.y - 74;
    ctx.fillStyle = fight.surge !== 0 ? '#ff8a5c' : GOLD;
    ctx.save();
    ctx.translate(ax, ay);
    ctx.scale(dir, 1);
    ctx.beginPath();
    ctx.moveTo(26, 0);
    ctx.lineTo(-6, -15);
    ctx.lineTo(-6, -6);
    ctx.lineTo(-26, -6);
    ctx.lineTo(-26, 6);
    ctx.lineTo(-6, 6);
    ctx.lineTo(-6, 15);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    text(ctx, fight.surge !== 0 ? `tahan ${dir < 0 ? 'D →' : '← A'}!` : 'bersiap…',
      ax, ay - 30, { size: 15, align: 'center', weight: 800, color: GOLD });
  }
}

// Catch banner: the fish held up, name and weight counting up.
export function drawCatchBanner(ctx, caught, progress) {
  const sp = caught.species;
  const w = 560, h = 190, x = VIEW.w / 2 - w / 2, y = 120;
  panel(ctx, x, y, w, h, 18);
  text(ctx, sp.legendary ? '✦ LEGENDA NAIK ✦' : 'DAPAT!', VIEW.w / 2, y + 34,
    { size: 26, align: 'center', weight: 900, color: GOLD });
  ctx.save();
  ctx.translate(VIEW.w / 2 - 120, y + 112);
  drawFish(ctx, sp, clamp(90 + caught.kg * 22, 100, 240), { bend: Math.sin(progress * 9) * 0.25 });
  ctx.restore();
  const shownKg = caught.kg * clamp(progress * 1.6, 0, 1);
  text(ctx, sp.name, VIEW.w / 2 + 66, y + 84, { size: 27, weight: 800 });
  text(ctx, sp.latin, VIEW.w / 2 + 66, y + 110, { size: 14, color: DIM, font: 'Georgia, serif' });
  text(ctx, `${shownKg.toFixed(2)} kg`, VIEW.w / 2 + 66, y + 140, { size: 24, weight: 800, color: GOLD });
  text(ctx, `≈ ${formatRupiah(caught.value)} di pasar fajar`, VIEW.w / 2 + 66, y + 166, { size: 14.5, color: DIM });
}

// Shop panel in the hut.
export function drawShop(ctx, state, ui) {
  const w = 880, h = 520, x = VIEW.w / 2 - w / 2, y = 92;
  panel(ctx, x, y, w, h, 18);
  text(ctx, '🛖 Toko Gubuk Bagan', x + 32, y + 40, { size: 26, weight: 800 });
  text(ctx, formatRupiah(state.money), x + w - 32, y + 40, { size: 22, align: 'right', color: GOLD, weight: 800 });
  button(ctx, ui, 'close', x + w - 118, y + h - 56, 86, 40, 'Tutup');
  let cy = y + 76;
  for (const shelf of GEAR_SHELVES) {
    text(ctx, shelf.title.toUpperCase(), x + 32, cy + 12, { size: 13, color: DIM, weight: 800 });
    cy += 30;
    const items = shelf.items;
    const bw = (w - 64 - (items.length - 1) * 10) / items.length;
    items.forEach((item, i) => {
      const bx = x + 32 + i * (bw + 10);
      const owned = shelf.kind !== 'bait' && state.owned[shelf.kind].includes(item.id);
      const equipped = shelf.kind !== 'bait' && state.gear[shelf.kind] === item.id;
      const stock = shelf.kind === 'bait' ? state.baitStock[item.id] || 0 : 0;
      ctx.fillStyle = equipped ? 'rgba(255,170,80,0.18)' : 'rgba(20,48,66,0.75)';
      ctx.strokeStyle = equipped ? GOLD : 'rgba(255,195,122,0.3)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(bx, cy, bw, 74, 10);
      ctx.fill();
      ctx.stroke();
      text(ctx, item.name, bx + 12, cy + 18, { size: 14.5, weight: 800 });
      const priceLine = equipped ? 'DIPAKAI' : owned ? 'pakai lagi'
        : shelf.kind === 'bait' ? `${formatRupiah(item.price)} / ${item.perPack} · stok ${stock}`
        : formatRupiah(item.price);
      text(ctx, priceLine, bx + 12, cy + 40, { size: 13, color: equipped ? GOLD : DIM });
      button(ctx, ui, `buy:${shelf.kind}:${item.id}`, bx + 10, cy + 50, bw - 20, 20,
        equipped ? '✓' : owned ? 'Pakai' : 'Beli', { size: 12.5 });
    });
    cy += 88;
  }
  const gear = gearStats(state);
  text(ctx, `Joran ${gear.rod.name} · lemparan ${gear.castDistance} m · senar ${gear.line.name} · lampu ${gear.lantern.name}`,
    x + 32, y + h - 36, { size: 14, color: DIM });
}

// The log book: species grid with best weights and tonight's worth.
export function drawLogBook(ctx, state, ui) {
  const w = 920, h = 540, x = VIEW.w / 2 - w / 2, y = 84;
  panel(ctx, x, y, w, h, 18);
  const hold = holdSummary(state.hold, true);
  text(ctx, '📖 Buku Tangkapan', x + 32, y + 40, { size: 26, weight: 800 });
  text(ctx, `Malam ini: ${hold.count} ekor · ${hold.kg.toFixed(1)} kg · ≈ ${formatRupiah(hold.value)}`,
    x + w - 32, y + 40, { size: 17, align: 'right', color: GOLD, weight: 700 });
  button(ctx, ui, 'close', x + w - 118, y + h - 56, 86, 40, 'Tutup');
  const rows = logRows(state.log);
  const cols = 3, cellW = (w - 64) / cols, cellH = 86;
  rows.forEach((row, i) => {
    const cx = x + 32 + (i % cols) * cellW;
    const cy = y + 72 + Math.floor(i / cols) * cellH;
    ctx.fillStyle = row.seen ? 'rgba(20,48,66,0.75)' : 'rgba(12,30,44,0.6)';
    ctx.strokeStyle = row.species.legendary && row.seen ? GOLD : 'rgba(255,195,122,0.22)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(cx + 4, cy, cellW - 8, cellH - 10, 10);
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.translate(cx + 62, cy + 34);
    drawFish(ctx, row.species, 92, { alpha: row.seen ? 1 : 0.16 });
    ctx.restore();
    text(ctx, row.seen ? row.species.name : '???', cx + 118, cy + 22, { size: 15.5, weight: 800 });
    if (row.seen) {
      text(ctx, `×${row.count} · terbaik ${row.bestKg.toFixed(2)} kg`, cx + 118, cy + 44, { size: 13, color: DIM });
      text(ctx, `pertama ${row.firstAt} · ${Math.round(row.species.price / 1000)}rb/kg`, cx + 118, cy + 62, { size: 12.5, color: DIM });
    } else {
      text(ctx, row.species.legendary ? 'legenda…' : 'belum pernah naik', cx + 118, cy + 44, { size: 13, color: DIM });
    }
  });
}

// Villagers and their requests.
export function drawQuests(ctx, state, ui) {
  const w = 820, h = 540, x = VIEW.w / 2 - w / 2, y = 84;
  panel(ctx, x, y, w, h, 18);
  text(ctx, '💬 Warga Teluk', x + 32, y + 40, { size: 26, weight: 800 });
  button(ctx, ui, 'close', x + w - 118, y + h - 56, 86, 40, 'Tutup');
  const stats = flatStats(state);
  let cy = y + 74;
  for (const quest of QUESTS) {
    const person = CHARACTERS.find((c) => c.id === quest.from);
    const done = state.questsClaimed.includes(quest.id);
    const prog = questProgress(quest, stats);
    ctx.fillStyle = done ? 'rgba(46,94,62,0.55)' : 'rgba(20,48,66,0.75)';
    ctx.strokeStyle = done ? '#58c98a' : 'rgba(255,195,122,0.25)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(x + 28, cy, w - 56, 48, 10);
    ctx.fill();
    ctx.stroke();
    text(ctx, `${done ? '✓' : '•'} ${quest.title}`, x + 48, cy + 17, { size: 16, weight: 800 });
    text(ctx, `${person.name} — ${quest.ask}`, x + 48, cy + 37, { size: 13.5, color: DIM });
    text(ctx, done ? `+${formatRupiah(quest.reward)}` : `${Math.min(prog.now, prog.need)}/${prog.need} · ${formatRupiah(quest.reward)}`,
      x + w - 48, cy + 24, { size: 14.5, align: 'right', color: done ? '#7fe0a8' : GOLD, weight: 700 });
    cy += 56;
  }
}

export function drawTitle(ctx, ui, records) {
  ctx.fillStyle = 'rgba(4,14,24,0.42)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  text(ctx, 'BAGAN', VIEW.w / 2, 150, { size: 104, align: 'center', weight: 900, font: 'Georgia, serif', color: '#ffe9c4' });
  text(ctx, '— One Night on the Stilts —', VIEW.w / 2, 212, { size: 27, align: 'center', font: 'Georgia, serif', color: GOLD });
  text(ctx, 'Semalam memancing dari bagan di tengah teluk. Lampu menarik ikan,', VIEW.w / 2, 262, { size: 17.5, align: 'center' });
  text(ctx, 'fajar menentukan harga. Baca gigitannya, jaga tegangannya.', VIEW.w / 2, 288, { size: 17.5, align: 'center' });
  panel(ctx, VIEW.w / 2 - 330, 322, 660, 150);
  const lines = [
    '🖱  Tahan & lepas klik — melempar umpan (arah + tenaga)',
    '🎣  Klik saat pelampung tenggelam — menyambar gigitan',
    '🌀  Tahan klik menggulung · lepas di zona merah · A/D melawan larian',
    '1–5 spot · B ganti umpan · W/S kedalaman · toko & buku ikan di kiri',
  ];
  lines.forEach((line, i) => text(ctx, line, VIEW.w / 2, 352 + i * 32, { size: 16.5, align: 'center' }));
  button(ctx, ui, 'start', VIEW.w / 2 - 150, 508, 300, 58, '🌙  MULAI MALAM INI', { size: 20, active: true });
  if (records && records.bestValue > 0) {
    text(ctx, `Malam terbaik: ${formatRupiah(records.bestValue)} · ikan terbesar ${records.bestKg.toFixed(1)} kg · ${records.nights} malam di bagan`,
      VIEW.w / 2, 606, { size: 15, align: 'center', color: DIM });
  }
}

// Dawn market summary: what the night was worth.
export function drawDawnSummary(ctx, state, ui, summary) {
  ctx.fillStyle = 'rgba(20,26,44,0.35)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const w = 780, h = 560, x = VIEW.w / 2 - w / 2, y = 76;
  panel(ctx, x, y, w, h, 20);
  text(ctx, '🌅 Pasar Fajar', VIEW.w / 2, y + 46, { size: 34, align: 'center', weight: 900, font: 'Georgia, serif', color: '#ffe9c4' });
  text(ctx, `Malam ke-${state.nightNumber} selesai · Bu Sari menimbang tangkapanmu`,
    VIEW.w / 2, y + 82, { size: 15.5, align: 'center', color: DIM });
  const rows = [
    ['Ikan naik', `${summary.count} ekor · ${summary.kg.toFixed(1)} kg`],
    ['Hasil penjualan', formatRupiah(summary.value)],
    ['Target malam ini', `${formatRupiah(state.quota)} ${summary.value >= state.quota ? '✓ tercapai' : '— belum tercapai'}`],
    ['Ikan terbesar', summary.best ? `${SPECIES_BY_ID[summary.best.speciesId].name} ${summary.best.kg.toFixed(2)} kg` : '—'],
    ['Permintaan warga', `${state.questsClaimed.length} selesai`],
    ['Uang sekarang', formatRupiah(state.money)],
  ];
  rows.forEach(([label, value], i) => {
    const ry = y + 128 + i * 38;
    text(ctx, label, x + 70, ry, { size: 17, color: DIM });
    text(ctx, value, x + w - 70, ry, { size: 18, align: 'right', weight: 800, color: i === 1 ? GOLD : INK });
  });
  if (summary.best) {
    ctx.save();
    ctx.translate(VIEW.w / 2, y + 392);
    drawFish(ctx, SPECIES_BY_ID[summary.best.speciesId], clamp(110 + summary.best.kg * 18, 120, 250));
    ctx.restore();
  }
  const feats = earnedFeats(flatStats(state));
  const featLine = feats.length
    ? `🏅 ${feats.slice(0, 6).map((f) => f.name).join(' · ')}${feats.length > 6 ? ` · +${feats.length - 6} lagi` : ''}`
    : 'Belum ada lencana malam ini.';
  text(ctx, featLine, VIEW.w / 2, y + h - 92, { size: 14, align: 'center', color: GOLD });
  button(ctx, ui, 'next-night', VIEW.w / 2 - 170, y + h - 66, 340, 48,
    `🌙  MALAM KE-${state.nightNumber + 1}`, { size: 18, active: true });
}

// Small prompt line above the controls, telling the player the next verb.
export function drawPrompt(ctx, str) {
  if (!str) return;
  ctx.font = '700 17px system-ui, sans-serif';
  const w = ctx.measureText(str).width + 44;
  panel(ctx, VIEW.w / 2 - w / 2, VIEW.h - 148, w, 40, 12);
  text(ctx, str, VIEW.w / 2, VIEW.h - 127, { size: 17, align: 'center', weight: 700 });
}
