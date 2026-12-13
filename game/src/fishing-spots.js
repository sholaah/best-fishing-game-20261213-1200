// The five places you can drop a line from the bagan, and the bite model
// that decides who is down there: spot table × hour × tide × bait × depth.

import { SPECIES_BY_ID } from './species-catalogue.js';
import { tideFeeding } from './night-clock.js';
import { clamp } from './random.js';

export const SPOTS = [
  { id: 'lampu', name: 'Tepi Lampu', key: '1', x: 0.62, locked: false,
    desc: 'Di bawah cahaya petromaks. Ikan kecil berkumpul, cumi datang.',
    table: { tembang: 10, kembung: 9, cumi: 7, belanak: 5, kerong: 3, emas: 1 } },
  { id: 'gelap', name: 'Sisi Gelap', key: '2', x: 0.30, locked: false,
    desc: 'Belakang gubuk, tanpa cahaya. Sepi, tapi yang datang lebih besar.',
    table: { kerong: 6, baronang: 6, layur: 5, kakap: 3, belanak: 3, pari: 2 } },
  { id: 'karang', name: 'Tepi Karang', key: '3', x: 0.80, locked: false,
    desc: 'Drop-off karang di timur. Rumah kakap dan kerapu.',
    table: { kakap: 7, kerapu: 6, baronang: 5, kerong: 4, tongkol: 2, raja: 1 } },
  { id: 'arus', name: 'Alur Arus', key: '4', x: 0.12, locked: false,
    desc: 'Arus membawa umpan alami; pemburu cepat patroli di sini.',
    table: { tongkol: 8, tenggiri: 6, kembung: 6, layur: 3, hiu: 2 } },
  { id: 'lepas', name: 'Karang Lepas', key: '5', x: 0.93, locked: true, unlockCost: 400000,
    desc: 'Naik perahu kecil ke karang luar. Sekali sewa, semalam penuh.',
    table: { kerapu: 7, kakap: 6, tenggiri: 5, hiu: 4, pari: 4, raja: 2, emas: 1 } },
];

export const SPOTS_BY_ID = Object.fromEntries(SPOTS.map((s) => [s.id, s]));

// How strongly a species wants this bait, depth and hour. 0 = will not bite.
export function speciesAppetite(sp, ctx) {
  const hour = ctx.minutes / 60; // 18..30
  if (hour < sp.hours[0] || hour > sp.hours[1]) return 0;
  const baitFit = sp.baits.includes(ctx.bait) ? 1.6 : 0.35;
  const depthFit = 1 - Math.abs(sp.depth - ctx.depth) * 1.15;
  if (depthFit <= 0.05) return 0;
  // Lantern light draws the small schooling fish in; big hunters shy from it.
  let lightFit = 1;
  if (ctx.spotId === 'lampu') lightFit = sp.kg[1] < 1 ? 0.8 + ctx.lantern * 0.5 : 0.55;
  if (ctx.spotId === 'gelap') lightFit = sp.kg[1] > 2 ? 1.25 : 0.8;
  return baitFit * depthFit * lightFit;
}

// Roll who bites next at this spot, or null for a quiet spell.
// ctx: { spotId, bait, depth, minutes, lantern, tidePhase }
export function rollBite(rng, ctx) {
  const spot = SPOTS_BY_ID[ctx.spotId];
  const pairs = [];
  let total = 0;
  for (const [id, base] of Object.entries(spot.table)) {
    const sp = SPECIES_BY_ID[id];
    const w = base * speciesAppetite(sp, ctx) * (sp.legendary ? 0.16 : 1);
    if (w > 0) { pairs.push([sp, w]); total += w; }
  }
  if (!pairs.length) return null;
  const feeding = tideFeeding(ctx.minutes, ctx.tidePhase || 0);
  // Quiet water: sometimes nothing is hungry at all.
  if (!rng.chance(clamp(0.40 * feeding, 0.15, 0.72))) return null;
  return rng.weighted(pairs);
}

// Seconds until the next nibble or bite, given the water's mood.
export function biteWaitSeconds(rng, ctx) {
  const feeding = tideFeeding(ctx.minutes, ctx.tidePhase || 0);
  const base = rng.range(2.2, 6.5) / feeding;
  return clamp(base, 1.2, 11);
}

export function rollWeight(rng, sp) {
  return Math.round(rng.skewedWeight(sp.kg[0], sp.kg[1]) * 100) / 100;
}

// What the fish is worth: dawn market pays full price plus a rare bonus,
// selling early at the hut takes a cut.
export function fishValue(sp, kg, atDawnMarket) {
  let v = sp.price * kg;
  if (atDawnMarket) v *= sp.legendary ? 1.5 : 1.15;
  else v *= 0.7;
  return Math.round(v / 500) * 500;
}
