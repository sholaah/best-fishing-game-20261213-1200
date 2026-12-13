// The catch log book: every species met, its best weight, how many, and
// the hour it first came up — plus what tonight's hold is worth.

import { SPECIES, SPECIES_BY_ID } from './species-catalogue.js';
import { fishValue } from './fishing-spots.js';
import { formatClock } from './night-clock.js';

export function emptyLog() {
  return {}; // speciesId -> { count, bestKg, firstAt }
}

export function recordCatch(log, speciesId, kg, minutes) {
  const entry = log[speciesId] || { count: 0, bestKg: 0, firstAt: minutes };
  entry.count += 1;
  entry.bestKg = Math.max(entry.bestKg, kg);
  log[speciesId] = entry;
  return entry;
}

// Rows for the log panel, in catalogue order, unseen species as silhouettes.
export function logRows(log) {
  return SPECIES.map((sp) => {
    const e = log[sp.id];
    return {
      species: sp,
      seen: Boolean(e),
      count: e ? e.count : 0,
      bestKg: e ? e.bestKg : 0,
      firstAt: e ? formatClock(e.firstAt) : '—',
    };
  });
}

export function holdSummary(hold, atDawnMarket) {
  let kg = 0, value = 0;
  let best = null;
  for (const fish of hold) {
    kg += fish.kg;
    value += fishValue(SPECIES_BY_ID[fish.speciesId], fish.kg, atDawnMarket);
    if (!best || fish.kg > best.kg) best = fish;
  }
  return { count: hold.length, kg: Math.round(kg * 100) / 100, value, best };
}

export function speciesSeenCount(log) {
  return Object.keys(log).length;
}
