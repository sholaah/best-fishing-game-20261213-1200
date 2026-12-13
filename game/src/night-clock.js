// The night clock: dusk 18:00 to dawn 06:00. Hour, tide and moon decide
// which fish are awake, and the sky colours follow the same curve.

import { clamp, lerp } from './random.js';

export const NIGHT_START = 18 * 60; // minutes
export const NIGHT_END = 30 * 60;   // 06:00 next morning, as 30:00

export function formatClock(minutes) {
  const m = ((Math.floor(minutes) % 1440) + 1440) % 1440;
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

// 0 at dusk, 1 at dawn.
export function nightProgress(minutes) {
  return clamp((minutes - NIGHT_START) / (NIGHT_END - NIGHT_START), 0, 1);
}

// Tide height -1..1, two swells a night; fish feed hardest as it turns.
export function tideHeight(minutes, phase = 0) {
  const t = (minutes - NIGHT_START) / (NIGHT_END - NIGHT_START);
  return Math.sin(t * Math.PI * 2 + phase);
}

export function tideLabel(minutes, phase = 0) {
  const h = tideHeight(minutes, phase);
  const rising = tideHeight(minutes + 10, phase) > h;
  if (h > 0.75) return 'pasang penuh';
  if (h < -0.75) return 'surut';
  return rising ? 'air naik' : 'air turun';
}

// Feeding multiplier: peaks when the tide is moving, slack at the turn.
export function tideFeeding(minutes, phase = 0) {
  const slope = Math.abs(tideHeight(minutes + 15, phase) - tideHeight(minutes - 15, phase));
  return 0.75 + slope * 1.1;
}

// Sky/sea palette keyframes across the night: [progress, skyTop, skyLow, sea, glow]
const PALETTE = [
  [0.00, '#2b3a67', '#e8835a', '#1d4e5e', '#ffb36b'], // dusk embers
  [0.12, '#16264d', '#7a4a63', '#123c4c', '#ff9d5c'], // last light
  [0.30, '#0a1836', '#1d3358', '#0a2e3e', '#ffc37a'], // deep night
  [0.55, '#071228', '#16294d', '#082636', '#ffd08a'], // midnight
  [0.80, '#0a1a3a', '#27406b', '#0b3040', '#ffc37a'], // small hours
  [0.93, '#27406b', '#c97a5e', '#17505e', '#ffb36b'], // first grey
  [1.00, '#5a7fae', '#f2b879', '#2a6a74', '#ffe0a3'], // dawn market
];

function hexRgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}

function mixHex(a, b, t) {
  const ca = hexRgb(a), cb = hexRgb(b);
  const c = ca.map((v, i) => Math.round(lerp(v, cb[i], t)));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

export function paletteAt(minutes) {
  const p = nightProgress(minutes);
  for (let i = 0; i < PALETTE.length - 1; i++) {
    const [p0, ...c0] = PALETTE[i];
    const [p1, ...c1] = PALETTE[i + 1];
    if (p >= p0 && p <= p1) {
      const t = (p - p0) / (p1 - p0);
      return {
        skyTop: mixHex(c0[0], c1[0], t),
        skyLow: mixHex(c0[1], c1[1], t),
        sea: mixHex(c0[2], c1[2], t),
        glow: mixHex(c0[3], c1[3], t),
        darkness: clamp(1 - Math.abs(p - 0.55) * 1.5, 0.25, 1),
      };
    }
  }
  const last = PALETTE[PALETTE.length - 1];
  return { skyTop: last[1], skyLow: last[2], sea: last[3], glow: last[4], darkness: 0.3 };
}

// Which named stretch of the night we are in, for HUD and quests.
export function nightPhaseName(minutes) {
  const h = (minutes / 60) % 24;
  if (h >= 18 && h < 20) return 'senja';
  if (h >= 20 && h < 23) return 'malam awal';
  if (h >= 23 || h < 2) return 'tengah malam';
  if (h >= 2 && h < 4.5) return 'dini hari';
  return 'fajar';
}
