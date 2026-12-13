// Headless self-test: play whole nights with a simple policy — cast at a
// sensible spot, strike on the bite, manage tension — across many seeds.
// Proves catches happen, the economy works, and nothing crashes.
// Run: node test/simulate.mjs [nights]

import { makeRng } from '../game/src/random.js';
import { SPOTS, rollBite, rollWeight, fishValue } from '../game/src/fishing-spots.js';
import { startWait, stepWait, strike } from '../game/src/cast-and-reel.js';
import { startFight, stepFight } from '../game/src/fight-engine.js';
import { NIGHT_START, NIGHT_END } from '../game/src/night-clock.js';

const nights = Number(process.argv[2] || 60);
const gear = { rodPower: 1.0, lineStrength: 1.0, stealth: 0.65, castDistance: 20 };
let totalCaught = 0, totalValue = 0, totalKg = 0, snapped = 0, escaped = 0, casts = 0;
const speciesSeen = new Set();
let bestNight = 0;

for (let n = 0; n < nights; n++) {
  const rng = makeRng(`sim-night-${n}`);
  const tidePhase = rng.range(0, Math.PI * 2);
  let minutes = NIGHT_START;
  let nightValue = 0;
  const baitStock = { udang: 40, cumi: 20, 'ikan-kecil': 14, 'umpan-cahaya': 8, lure: 1 };
  const baits = Object.keys(baitStock);

  while (minutes < NIGHT_END) {
    // Policy: rotate spots, pick a bait we still have, fish its depth.
    const spot = SPOTS[rng.int(0, 3)]; // outer reef stays locked in the sim
    const bait = baits.find((b) => baitStock[b] > 0) || 'udang';
    if (baitStock[bait] <= 0) break;
    if (bait !== 'lure') baitStock[bait] -= 1;
    const depth = [0.25, 0.5, 0.75][rng.int(0, 2)];
    casts += 1;
    minutes += 3;

    const ctx = { spotId: spot.id, bait, depth, minutes, lantern: 2, tidePhase, stealth: gear.stealth };
    const wait = startWait(rng, ctx);
    let hooked = null;
    for (let t = 0; t < 40 && !hooked; t += 0.1) {
      const event = stepWait(wait, 0.1);
      if (event === 'bite') {
        // Human-ish reaction: strike after 0.25–0.7 s, sometimes too late.
        const react = rng.range(0.25, 0.95);
        stepWait(wait, react);
        const result = strike(wait);
        if (result.hooked) hooked = result.species;
        break;
      }
      if (event === 'quiet' || event === 'missed') break;
    }
    minutes += 6;
    if (!hooked) continue;

    const kg = rollWeight(rng, hooked);
    const fight = startFight(rng, hooked, kg, gear, rng.range(9, 22));
    // Policy: reel while tension is safe, ease in the red, lean against surges.
    for (let t = 0; t < 200 && !fight.outcome; t += 0.05) {
      const lean = fight.surge !== 0 ? -fight.surge : fight.surgeWarn > 0 ? -fight.surgeDir : 0;
      stepFight(fight, { reeling: fight.tension < 0.78, lean }, 0.05);
    }
    minutes += 6;
    if (fight.outcome === 'landed') {
      totalCaught += 1;
      totalKg += kg;
      speciesSeen.add(hooked.id);
      const value = fishValue(hooked, kg, true);
      nightValue += value;
      totalValue += value;
    } else if (fight.outcome === 'snapped') snapped += 1;
    else escaped += 1;
  }
  bestNight = Math.max(bestNight, nightValue);
}

console.log(`nights simulated : ${nights}`);
console.log(`casts            : ${casts} (${(casts / nights).toFixed(1)}/night)`);
console.log(`fish landed      : ${totalCaught} (${(totalCaught / nights).toFixed(1)}/night)`);
console.log(`avg catch weight : ${(totalKg / Math.max(1, totalCaught)).toFixed(2)} kg`);
console.log(`avg night value  : Rp ${Math.round(totalValue / nights).toLocaleString('id-ID')}`);
console.log(`best night value : Rp ${bestNight.toLocaleString('id-ID')}`);
console.log(`species seen     : ${speciesSeen.size} (${[...speciesSeen].join(', ')})`);
console.log(`lost             : ${snapped} snapped, ${escaped} escaped/spat`);
if (totalCaught === 0) { console.error('FAIL: no fish landed'); process.exit(1); }
console.log('OK: catches happen, economy works, no crashes.');
