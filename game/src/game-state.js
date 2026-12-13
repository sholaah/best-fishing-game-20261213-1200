// One night's state: money, gear, bait box, the hold of caught fish, the
// log book, quest and feat statistics, and what carries to the next night.

import { makeRng } from './random.js';
import { NIGHT_START } from './night-clock.js';
import { emptyLog, recordCatch, holdSummary, speciesSeenCount } from './catch-log.js';
import { QUESTS, questDone } from './quests.js';

export function newNight(seedText, carry = null) {
  const rng = makeRng(seedText);
  return {
    seed: seedText,
    rng,
    tidePhase: rng.range(0, Math.PI * 2),
    minutes: NIGHT_START,
    nightNumber: carry ? carry.nightNumber + 1 : 1,
    money: carry ? carry.money : 150000,
    gear: carry ? { ...carry.gear } : { rod: 'bambu', line: 'senar-025', lantern: 'pelita' },
    owned: carry ? JSON.parse(JSON.stringify(carry.owned))
      : { rod: ['bambu'], line: ['senar-025'], lantern: ['pelita'] },
    baitStock: carry ? { ...carry.baitStock } : { udang: 20, cumi: 6 },
    bait: 'udang',
    spotId: 'lampu',
    depth: 0.35,
    unlockedSpots: carry ? [...carry.unlockedSpots] : [],
    hold: [],            // tonight's fish: { speciesId, kg, at }
    log: carry ? JSON.parse(JSON.stringify(carry.log)) : emptyLog(),
    questsClaimed: [],
    toasts: [],
    stats: {
      caught: 0, snapped: 0, spat: 0, escaped: 0, casts: 0,
      bySpecies: {}, bestBySpecies: {}, spotsCaughtSet: {},
      patientCatch: false, quickStrike: false, nightDone: false,
    },
    quota: 300000 + ((carry ? carry.nightNumber : 0) * 150000), // tonight's target value
  };
}

export function addCatch(state, species, kg, spotId) {
  state.hold.push({ speciesId: species.id, kg, at: state.minutes });
  recordCatch(state.log, species.id, kg, state.minutes);
  const s = state.stats;
  s.caught += 1;
  s.bySpecies[species.id] = (s.bySpecies[species.id] || 0) + 1;
  s.bestBySpecies[species.id] = Math.max(s.bestBySpecies[species.id] || 0, kg);
  s.spotsCaughtSet[spotId] = true;
}

// The flat stats object quests and feats read from.
export function flatStats(state) {
  const hold = holdSummary(state.hold, true);
  return {
    ...state.stats,
    totalKg: hold.kg,
    holdValue: hold.value,
    bestKg: hold.best ? hold.best.kg : 0,
    variety: speciesSeenCount(state.log),
    spotsCaught: Object.keys(state.stats.spotsCaughtSet).length,
    questsDone: state.questsClaimed.length,
  };
}

// Claim any quests tonight's fishing has satisfied; returns their titles.
export function claimFinishedQuests(state) {
  const stats = flatStats(state);
  const newly = [];
  for (const quest of QUESTS) {
    if (state.questsClaimed.includes(quest.id)) continue;
    if (questDone(quest, stats)) {
      state.questsClaimed.push(quest.id);
      state.money += quest.reward;
      newly.push(quest);
    }
  }
  return newly;
}

export function carryOver(state) {
  return {
    nightNumber: state.nightNumber,
    money: state.money,
    gear: state.gear,
    owned: state.owned,
    baitStock: state.baitStock,
    unlockedSpots: state.unlockedSpots,
    log: state.log,
  };
}

export function toast(state, text) {
  state.toasts.push({ text, born: performance.now() });
  if (state.toasts.length > 4) state.toasts.shift();
}
