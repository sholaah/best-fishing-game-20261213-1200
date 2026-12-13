// Staged scenes for the entry screenshots (?shot=cover|catch|log|dawn).
// Each builds an honest mid-game state — real hold, real log, real fight —
// and freezes it at a readable frame for the judge's contact sheet.

import { SPECIES_BY_ID } from './species-catalogue.js';
import { startFight } from './fight-engine.js';
import { gearStats } from './gear-shop.js';
import { recordCatch, holdSummary } from './catch-log.js';
import { fishValue } from './fishing-spots.js';

function seedHold(state, catches) {
  for (const [speciesId, kg, at] of catches) {
    state.hold.push({ speciesId, kg, at });
    recordCatch(state.log, speciesId, kg, at);
    state.stats.caught += 1;
    state.stats.bySpecies[speciesId] = (state.stats.bySpecies[speciesId] || 0) + 1;
    state.stats.bestBySpecies[speciesId] = Math.max(state.stats.bestBySpecies[speciesId] || 0, kg);
  }
}

const EVENING_CATCH = [
  ['kembung', 0.42, 19 * 60 + 12], ['tembang', 0.21, 19 * 60 + 31],
  ['cumi', 0.55, 20 * 60 + 4], ['kembung', 0.38, 20 * 60 + 22],
  ['belanak', 0.74, 20 * 60 + 47], ['cumi', 0.63, 21 * 60 + 15],
  ['kerong', 0.51, 21 * 60 + 58], ['baronang', 0.88, 22 * 60 + 26],
];

export function stageShot(name, state, ui) {
  ui.time = 42.5; // a fixed, flattering phase for waves and flicker
  state.money = 385000;
  state.gear = { rod: 'fiber', line: 'senar-035', lantern: 'petromaks' };
  state.owned = { rod: ['bambu', 'fiber'], line: ['senar-025', 'senar-035'], lantern: ['pelita', 'petromaks'] };
  state.baitStock = { udang: 14, cumi: 8, 'ikan-kecil': 5, 'umpan-cahaya': 3 };
  state.bait = 'ikan-kecil';
  seedHold(state, EVENING_CATCH);

  if (name === 'cover') {
    // 23:40 at the reef edge, a red snapper mid-fight in the green band.
    state.minutes = 23 * 60 + 40;
    state.spotId = 'karang';
    state.depth = 0.75;
    const sp = SPECIES_BY_ID.kakap;
    ui.fight = startFight(state.rng, sp, 3.24, gearStats(state), 11);
    ui.fight.tension = 0.56;
    ui.fight.stamina = ui.fight.maxStamina * 0.62;
    ui.fight.surgeWarn = 0.5;
    ui.fight.surgeDir = 1;
    ui.mode = 'fight';
    ui.prompt = 'Tahan klik menggulung · lepas di zona merah · A/D melawan larian';
  } else if (name === 'catch') {
    // 02:15, a grouper just lifted clear of the water.
    state.minutes = 26 * 60 + 15;
    state.spotId = 'karang';
    seedHold(state, [['kakap', 3.24, 23 * 60 + 44], ['layur', 1.35, 25 * 60 + 8]]);
    const sp = SPECIES_BY_ID.kerapu;
    ui.caught = { species: sp, kg: 4.62, value: fishValue(sp, 4.62, true) };
    ui.catchTimer = 1.15;
    ui.mode = 'catch';
  } else if (name === 'log') {
    // 01:30, checking the log book against tonight's worth.
    state.minutes = 25 * 60 + 30;
    state.spotId = 'lampu';
    seedHold(state, [
      ['kakap', 3.24, 23 * 60 + 44], ['tongkol', 1.9, 24 * 60 + 20],
      ['layur', 1.35, 25 * 60 + 8], ['kerapu', 2.4, 25 * 60 + 19],
    ]);
    // A few species met on earlier nights, for a fuller book.
    recordCatch(state.log, 'tenggiri', 3.8, 20 * 60 + 5);
    recordCatch(state.log, 'pari', 5.6, 27 * 60 + 40);
    ui.mode = 'idle';
    ui.panel = 'log';
  } else if (name === 'dawn') {
    // 06:00, the market weighs the night.
    state.minutes = 30 * 60;
    state.spotId = 'lampu';
    seedHold(state, [
      ['kakap', 3.24, 23 * 60 + 44], ['tongkol', 1.9, 24 * 60 + 20],
      ['layur', 1.35, 25 * 60 + 8], ['kerapu', 4.62, 26 * 60 + 15],
      ['cumi', 0.71, 27 * 60 + 2], ['baronang', 1.05, 28 * 60 + 31],
      ['emas', 1.48, 29 * 60 + 12],
    ]);
    state.stats.nightDone = true;
    state.questsClaimed = ['q-cumi', 'q-berat', 'q-emas'];
    ui.summary = holdSummary(state.hold, true);
    state.money += ui.summary.value;
    ui.mode = 'dawn';
  } else {
    ui.mode = 'title';
  }
}
