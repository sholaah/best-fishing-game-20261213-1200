// BAGAN — One Night on the Stilts. Boot, the state machine that runs a
// night (cast → wait → strike → fight → catch → dawn market), particles,
// and the wiring between input, simulation and renderer.

import { makeInput } from './input.js';
import { ensureAudio, startAmbient, sfx } from './audio-synth.js';
import { newNight, addCatch, claimFinishedQuests, carryOver, toast } from './game-state.js';
import { gearStats, buyGear, BAITS, RODS, LINES, LANTERNS, formatRupiah } from './gear-shop.js';
import { SPOTS, SPOTS_BY_ID, rollWeight, fishValue } from './fishing-spots.js';
import { startCast, stepCast, startWait, stepWait, strike } from './cast-and-reel.js';
import { startFight, stepFight } from './fight-engine.js';
import { holdSummary } from './catch-log.js';
import { NIGHT_END } from './night-clock.js';
import { clamp } from './random.js';
import {
  VIEW, FISHER_X, LANTERN, drawSkyAndSea, drawLanternLight, drawFishShadows,
  drawPlatform, drawFisher,
} from './sea-and-sky.js';
import {
  drawHud, drawControls, drawSpotMarkers, drawLine, drawBobber, drawParticles,
  drawFight, drawCatchBanner, drawShop, drawLogBook, drawQuests, drawTitle,
  drawDawnSummary, drawPrompt,
} from './renderer.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.w;
canvas.height = VIEW.h;

const params = new URLSearchParams(location.search);
const seed = params.get('seed') || `bagan-${new Date().toISOString().slice(0, 10)}`;
const shotName = params.get('shot');

let records = { bestValue: 0, bestKg: 0, nights: 0 };
try { records = { ...records, ...JSON.parse(localStorage.getItem('bagan-records') || '{}') }; } catch { /* fresh */ }

let state = newNight(seed);
const ui = {
  mode: 'title', panel: null, buttons: [], mouseX: 640, mouseY: 360,
  charge: 0, cast: null, wait: null, fight: null, caught: null, catchTimer: 0,
  bobber: null, particles: [], time: 0, frozen: false, summary: null,
  prompt: '', reelClickTimer: 0,
};
const input = makeInput(canvas, (fx, fy) => ({ x: fx * VIEW.w, y: fy * VIEW.h }));

if (shotName) {
  stageShot(shotName, state, ui);
  ui.frozen = true;
}

function facing() {
  return SPOTS_BY_ID[state.spotId].x * VIEW.w >= FISHER_X ? 1 : -1;
}

function splash(x, y, n = 16, power = 1) {
  for (let i = 0; i < n; i++) {
    ui.particles.push({
      kind: 'drop', x, y,
      vx: (Math.random() - 0.5) * 190 * power,
      vy: -(60 + Math.random() * 190) * power,
      size: 1.6 + Math.random() * 2.6, life: 0.55 + Math.random() * 0.5,
    });
  }
  ui.particles.push({ kind: 'ring', x, y: VIEW.waterY + 4, r: 8, life: 1 });
}

function stepParticles(dt) {
  for (const p of ui.particles) {
    p.life -= dt;
    if (p.kind === 'ring') p.r += dt * 95;
    else { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt; }
  }
  ui.particles = ui.particles.filter((p) => p.life > 0);
}

function advanceClock(minutes) {
  state.minutes += minutes;
  if (state.minutes >= NIGHT_END && ui.mode !== 'dawn') endNight();
}

function endNight() {
  state.minutes = NIGHT_END;
  state.stats.nightDone = true;
  const summary = holdSummary(state.hold, true);
  state.money += summary.value;
  ui.summary = summary;
  ui.mode = 'dawn';
  ui.panel = null;
  records.nights += 1;
  records.bestValue = Math.max(records.bestValue, summary.value);
  records.bestKg = Math.max(records.bestKg, summary.best ? summary.best.kg : 0);
  try { localStorage.setItem('bagan-records', JSON.stringify(records)); } catch { /* private mode */ }
  sfx.catchJingle(summary.value >= state.quota);
}

function baitContext() {
  const gear = gearStats(state);
  return {
    spotId: state.spotId, bait: state.bait, depth: state.depth,
    minutes: state.minutes, lantern: gear.lanternRadius,
    tidePhase: state.tidePhase, stealth: gear.stealth,
  };
}

function beginCast() {
  const stock = state.baitStock[state.bait] || 0;
  if (stock <= 0) {
    toast(state, `Umpan ${BAITS.find((b) => b.id === state.bait).name} habis — beli di toko gubuk.`);
    return;
  }
  ui.mode = 'charging';
  ui.charge = 0;
}

function releaseCast() {
  const gear = gearStats(state);
  const spot = SPOTS_BY_ID[state.spotId];
  const power = clamp(ui.charge, 0.08, 1);
  const targetX = clamp(spot.x * VIEW.w + (power - 0.62) * 340 * facing(), 60, VIEW.w - 60);
  const tip = drawFisher(ctx, { facing: facing(), rodBend: 0.15, time: ui.time });
  ui.cast = startCast(tip.tipX, tip.tipY, targetX, VIEW.waterY + 6, power);
  ui.castPower = power;
  ui.mode = 'casting';
  state.stats.casts += 1;
  const bait = BAITS.find((b) => b.id === state.bait);
  if (!bait.reusable) state.baitStock[state.bait] -= 1;
  sfx.cast();
}

function splashdown() {
  const x = ui.cast.targetX;
  ui.bobber = { x, y: VIEW.waterY + 2 };
  splash(x, VIEW.waterY + 2, 14, 0.8);
  sfx.splash(false);
  const ctxBait = baitContext();
  ui.wait = startWait(state.rng, ctxBait);
  // A cast far from the spot's heart finds quieter water.
  const spotX = SPOTS_BY_ID[state.spotId].x * VIEW.w;
  const accuracy = 1 - clamp(Math.abs(x - spotX) / 260, 0, 0.75);
  if (ui.wait.species && !state.rng.chance(accuracy)) ui.wait.species = null;
  ui.mode = 'waiting';
  advanceClock(1.5);
}

function doStrike() {
  const result = strike(ui.wait);
  sfx.strike();
  if (!result.hooked) {
    splash(ui.bobber.x, VIEW.waterY, 10, 0.7);
    toast(state, 'Terlalu cepat — ikan kaget dan pergi.');
    ui.mode = 'idle';
    ui.wait = null;
    advanceClock(1);
    return;
  }
  const gear = gearStats(state);
  const kg = rollWeight(state.rng, result.species);
  const distance = clamp(6 + ui.castPower * gear.castDistance * 0.8, 7, 34);
  ui.fight = startFight(state.rng, result.species, kg, gear, distance);
  ui.fightWaited = result.waited;
  if (result.waited >= 8) state.stats.patientCatch = true;
  if (ui.wait.biteWindow - result.windowLeft <= 0.4) state.stats.quickStrike = true;
  ui.mode = 'fight';
  splash(ui.bobber.x, VIEW.waterY, 26, 1.3);
  sfx.splash(true);
}

function finishFight() {
  const fight = ui.fight;
  const sp = fight.species;
  if (fight.outcome === 'landed') {
    addCatch(state, sp, fight.kg, state.spotId);
    ui.caught = { species: sp, kg: fight.kg, value: fishValue(sp, fight.kg, true) };
    ui.catchTimer = 0;
    ui.mode = 'catch';
    splash(FISHER_X + facing() * 70, VIEW.waterY, 30, 1.4);
    sfx.splash(true);
    sfx.catchJingle(Boolean(sp.legendary));
    for (const quest of claimFinishedQuests(state)) {
      toast(state, `✓ ${quest.title} selesai: +${formatRupiah(quest.reward)}`);
      sfx.quest();
    }
    advanceClock(3);
  } else {
    const messages = {
      snapped: 'Senar putus! Ikan membawa pergi umpannya.',
      spat: 'Kail terlepas dari mulutnya. Nyaris!',
      escaped: 'Ikan itu menemukan karang dan tidak kembali.',
    };
    toast(state, messages[fight.outcome] || 'Ikan lepas.');
    if (fight.outcome === 'snapped') {
      state.stats.snapped += 1;
      sfx.snap();
      if (state.bait === 'lure') {
        state.baitStock.lure = Math.max(0, (state.baitStock.lure || 0) - 1);
        toast(state, 'Umpan tiruan ikut hilang.');
      }
    }
    if (fight.outcome === 'spat') state.stats.spat += 1;
    if (fight.outcome === 'escaped') state.stats.escaped += 1;
    ui.mode = 'idle';
    advanceClock(2.5);
  }
  ui.fight = null;
  ui.wait = null;
}

function handleButton(id) {
  ensureAudio(); startAmbient();
  if (id === 'start') { ui.mode = 'idle'; toast(state, 'Pak Wiryo: "Jaga lampunya, ikan akan datang."'); return; }
  if (id === 'close') { ui.panel = null; return; }
  if (id === 'shop' || id === 'log' || id === 'quests') { ui.panel = ui.panel === id ? null : id; return; }
  if (id === 'sell') {
    if (!state.hold.length) { toast(state, 'Keranjang masih kosong.'); return; }
    const summary = holdSummary(state.hold, false);
    state.money += summary.value;
    state.hold = [];
    toast(state, `Terjual di gubuk: ${formatRupiah(summary.value)} (harga fajar lebih tinggi).`);
    sfx.coin();
    return;
  }
  if (id === 'bait') { cycleBait(); return; }
  if (id === 'next-night') {
    state = newNight(`${seed}-n${state.nightNumber + 1}`, carryOver(state));
    ui.mode = 'idle';
    ui.summary = null;
    toast(state, `Malam ke-${state.nightNumber}. Target ${formatRupiah(state.quota)}.`);
    return;
  }
  if (id.startsWith('spot:')) {
    const spot = SPOTS_BY_ID[id.slice(5)];
    if (spot.locked && !state.unlockedSpots.includes(spot.id)) {
      if (state.money >= spot.unlockCost) {
        state.money -= spot.unlockCost;
        state.unlockedSpots.push(spot.id);
        state.spotId = spot.id;
        toast(state, `Perahu disewa semalam: ${spot.name} terbuka.`);
        sfx.coin();
      } else {
        toast(state, `${spot.name} butuh sewa perahu ${formatRupiah(spot.unlockCost)}.`);
      }
      return;
    }
    state.spotId = spot.id;
    toast(state, `${spot.name} — ${spot.desc}`);
    return;
  }
  if (id.startsWith('buy:')) {
    const [, kind, itemId] = id.split(':');
    const shelves = { rod: RODS, line: LINES, lantern: LANTERNS, bait: BAITS };
    const item = shelves[kind].find((i) => i.id === itemId);
    const msg = buyGear(state, kind, item);
    if (msg) { toast(state, msg); sfx.coin(); }
  }
}

function cycleBait() {
  const ids = BAITS.map((b) => b.id);
  let i = ids.indexOf(state.bait);
  for (let step = 0; step < ids.length; step++) {
    i = (i + 1) % ids.length;
    if ((state.baitStock[ids[i]] || 0) > 0) break;
  }
  state.bait = ids[i];
  const bait = BAITS.find((b) => b.id === state.bait);
  toast(state, `Umpan: ${bait.name} ×${state.baitStock[state.bait] || 0} — ${bait.desc}`);
}

function update(dt) {
  ui.time += dt;
  ui.mouseX = input.mouseX;
  ui.mouseY = input.mouseY;
  stepParticles(dt);
  if (ui.frozen) { input.endFrame(); return; }

  // Button clicks first.
  if (input.mousePressed) {
    const hit = [...ui.buttons].reverse().find((b) =>
      input.mouseX >= b.x && input.mouseX <= b.x + b.w && input.mouseY >= b.y && input.mouseY <= b.y + b.h);
    if (hit) { handleButton(hit.id); input.mousePressed = false; }
  }

  // Keyboard shortcuts.
  for (const key of input.pressed) {
    if (key >= '1' && key <= '5') handleButton(`spot:${SPOTS[Number(key) - 1].id}`);
    if (key === 'b') cycleBait();
    if (key === 'w' || key === 'arrowup') state.depth = clamp(state.depth - 0.12, 0, 1);
    if (key === 's' || key === 'arrowdown') state.depth = clamp(state.depth + 0.12, 0, 1);
    if (key === 'escape') ui.panel = null;
  }

  const busy = ui.panel || ui.mode === 'title' || ui.mode === 'dawn';
  switch (ui.mode) {
    case 'idle':
      advanceClock(dt * 0.55);
      if (!busy && input.mousePressed && input.mouseY > 120) beginCast();
      if (!busy && input.pressed.has(' ')) beginCast();
      ui.prompt = 'Tahan klik untuk melempar umpan ke spot';
      break;
    case 'charging':
      ui.charge = clamp(ui.charge + dt * 0.85, 0, 1);
      if (input.mouseReleased || !input.reeling()) releaseCast();
      ui.prompt = 'Lepas untuk melempar — bidik tengah lingkaran spot';
      break;
    case 'casting':
      stepCast(ui.cast, dt);
      if (ui.cast.done) splashdown();
      ui.prompt = '';
      break;
    case 'waiting': {
      advanceClock(dt * 0.8);
      const event = stepWait(ui.wait, dt);
      if (event === 'nibble') sfx.nibble();
      if (event === 'bite') { sfx.bite(); splash(ui.bobber.x, VIEW.waterY, 18, 1); }
      if (event === 'missed') {
        toast(state, 'Gigitan terlewat — umpan dimakan, ikan pergi.');
        ui.mode = 'idle'; ui.wait = null; advanceClock(1);
      }
      if (event === 'quiet') {
        toast(state, 'Air sepi di sini. Coba spot, umpan, atau kedalaman lain.');
        ui.mode = 'idle'; ui.wait = null; advanceClock(2);
      }
      if (ui.mode === 'waiting' && (input.mousePressed || input.pressed.has(' '))) doStrike();
      ui.prompt = ui.wait && ui.wait.signal === 'bite' ? 'SAMBAR SEKARANG!'
        : 'Tunggu… sambar hanya saat pelampung tenggelam';
      break;
    }
    case 'fight': {
      advanceClock(dt * 0.25);
      stepFight(ui.fight, { reeling: input.reeling(), lean: input.lean }, dt);
      if (input.reeling()) {
        ui.reelClickTimer -= dt;
        if (ui.reelClickTimer <= 0) { sfx.reelClick(); ui.reelClickTimer = 0.09; }
      }
      if (Math.random() < dt * 6) {
        const fx = FISHER_X + facing() * (70 + ui.fight.distance * 13);
        splash(clamp(fx, 70, VIEW.w - 70), VIEW.waterY, 5, 0.8);
      }
      if (ui.fight.outcome) finishFight();
      ui.prompt = 'Tahan klik menggulung · lepas di zona merah · A/D melawan larian';
      break;
    }
    case 'catch':
      ui.catchTimer += dt;
      if (ui.catchTimer > 2.8 || input.mousePressed) { ui.mode = 'idle'; ui.caught = null; }
      ui.prompt = '';
      break;
    default:
      ui.prompt = '';
  }
  input.endFrame();
}

function draw() {
  ui.buttons = [];
  drawSkyAndSea(ctx, state.minutes, ui.time);
  const gear = gearStats(state);
  drawLanternLight(ctx, gear.lanternRadius, ui.time);
  drawFishShadows(ctx, ui.time, 4 + gear.lanternRadius * 3);
  drawSpotMarkers(ctx, state, ui.time);
  drawPlatform(ctx, ui.time);

  const rodBend = ui.mode === 'fight' ? clamp(ui.fight.tension * 0.95, 0, 1)
    : ui.mode === 'charging' ? 0.25 + ui.charge * 0.3
    : ui.mode === 'catch' ? 0.1 : 0.18;
  const tip = drawFisher(ctx, {
    facing: facing(), rodBend, time: ui.time,
    pose: ui.mode === 'catch' ? 'hold' : 'idle', holdFish: ui.caught,
  });

  if (ui.mode === 'casting' && ui.cast) {
    drawLine(ctx, tip, { x: ui.cast.x, y: ui.cast.y }, 0.3);
    ctx.fillStyle = '#e8e2d2';
    ctx.beginPath();
    ctx.arc(ui.cast.x, ui.cast.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (ui.mode === 'waiting' && ui.bobber) {
    drawLine(ctx, tip, { x: ui.bobber.x, y: ui.bobber.y - 14 }, ui.wait.signal === 'bite' ? 0.75 : 0.25);
    drawBobber(ctx, ui.bobber.x, ui.bobber.y, ui.wait.signal, ui.time);
  }
  if (ui.mode === 'fight' && ui.fight) {
    const fx = clamp(FISHER_X + facing() * (70 + ui.fight.distance * 13), 80, VIEW.w - 80);
    const fy = VIEW.waterY + 10 + Math.sin(ui.time * 7) * 4;
    drawLine(ctx, tip, { x: fx, y: fy - 8 }, ui.fight.tension);
    drawFight(ctx, ui.fight, { x: fx, y: fy }, ui.time);
  }
  if (ui.mode === 'catch' && ui.caught) {
    drawCatchBanner(ctx, ui.caught, clamp(ui.catchTimer / 1.4, 0, 1));
  }
  if (ui.mode === 'charging') {
    // Power arc over the fisher.
    const px = FISHER_X, py = VIEW.deckY - 190;
    ctx.strokeStyle = 'rgba(243,234,216,0.4)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(px, py, 44, Math.PI * 0.85, Math.PI * 2.15);
    ctx.stroke();
    ctx.strokeStyle = ui.charge > 0.85 ? '#ff8a5c' : '#ffc37a';
    ctx.beginPath();
    ctx.arc(px, py, 44, Math.PI * 0.85, Math.PI * (0.85 + ui.charge * 1.3));
    ctx.stroke();
  }

  drawParticles(ctx, ui.particles);
  if (ui.mode !== 'title') {
    drawHud(ctx, state, ui);
    drawControls(ctx, state, ui);
    drawPrompt(ctx, ui.panel ? '' : ui.prompt);
  }
  if (ui.panel === 'shop') drawShop(ctx, state, ui);
  if (ui.panel === 'log') drawLogBook(ctx, state, ui);
  if (ui.panel === 'quests') drawQuests(ctx, state, ui);
  if (ui.mode === 'title') drawTitle(ctx, ui, records);
  if (ui.mode === 'dawn' && ui.summary) drawDawnSummary(ctx, state, ui, ui.summary);
}

let last = performance.now();
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.05);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
