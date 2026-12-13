// The reel fight, as a pure simulation: tension you must read, stamina you
// must spend, surges you must answer. The renderer only draws this state;
// the headless self-test plays it with a simple policy.

import { clamp } from './random.js';

// gear: { rodPower, lineStrength, hookGrip }  fish: { species, kg }
export function startFight(rng, species, kg, gear, castDistance) {
  const sizeFactor = 0.55 + Math.min(1.6, kg / Math.max(0.4, species.kg[1])) * 0.75;
  return {
    species, kg,
    distance: castDistance,          // metres of line still out
    tension: 0.25,                   // 0 slack .. 1 snapping
    stamina: species.fight.stamina * sizeFactor * 46, // seconds of honest fight
    maxStamina: species.fight.stamina * sizeFactor * 46,
    strength: species.fight.strength * sizeFactor,
    surge: 0,                        // -1 left, 0 none, 1 right
    surgeTimer: rng.range(1.6, 3.2),
    surgeWarn: 0,                    // telegraph before the surge lands
    surgeDir: 0,
    restTimer: 0,                    // fish resting: reel freely
    elapsed: 0,
    outcome: null,                   // 'landed' | 'snapped' | 'spat' | 'escaped'
    gear,
    rng,
  };
}

// input: { reeling: bool, lean: -1|0|1 }  dt in seconds.
export function stepFight(f, input, dt) {
  if (f.outcome) return f;
  f.elapsed += dt;
  const style = f.species.fight.style;
  const tired = 1 - f.stamina / f.maxStamina; // 0 fresh .. 1 spent

  // Surge cycle: warn, surge, rest — the rhythm you learn to read.
  f.surgeTimer -= dt;
  if (f.surgeWarn > 0) {
    f.surgeWarn -= dt;
    if (f.surgeWarn <= 0) { f.surge = f.surgeDir; f.surgeTimer = f.rng.range(0.7, 1.3); }
  } else if (f.surge !== 0) {
    if (f.surgeTimer <= 0) {
      f.surge = 0;
      f.restTimer = f.rng.range(0.8, 1.8) * (0.6 + tired);
      f.surgeTimer = f.restTimer + f.rng.range(1.4, 3.0) * (1.15 - tired * 0.5);
    }
  } else if (f.surgeTimer <= 0) {
    f.surgeDir = f.rng.chance(0.5) ? -1 : 1;
    f.surgeWarn = style === 'dart' ? 0.35 : 0.6; // darts give less warning
    if (style === 'jet') f.surgeWarn = 0.45;
  }
  if (f.restTimer > 0) f.restTimer -= dt;

  const surging = f.surge !== 0;
  const answered = surging && input.lean === -f.surge; // lean against the run
  const wrongWay = surging && input.lean === f.surge;

  // Tension physics: reeling and surges load the line, easing sheds it.
  let load = 0;
  if (input.reeling) load += 0.40 * f.gear.rodPower;
  if (surging) load += f.strength * (answered ? 0.22 : wrongWay ? 0.72 : 0.48);
  if (style === 'dive' && surging) load += 0.18;       // grouper dives for the reef
  if (style === 'glide' && surging) load += 0.13;      // ray planes against you
  const shed = input.reeling ? 0.08 : 0.36;
  f.tension = clamp(f.tension + (load - shed) * dt * 1.55, 0, 1.15);

  // Distance: reeling gains line, a fresh surging fish takes it back.
  if (input.reeling && f.tension < 0.92) {
    f.distance -= dt * (2.3 * f.gear.rodPower) * (f.restTimer > 0 ? 1.5 : 1);
  }
  if (surging && !answered) f.distance += dt * f.strength * 2.8 * (1 - tired * 0.65);
  if (!input.reeling && f.tension < 0.08) f.distance += dt * 0.7; // slack drifts out
  f.distance = clamp(f.distance, 0, 60);

  // Stamina drains while the line is honestly loaded (the green band).
  if (f.tension > 0.3 && f.tension < 0.85) {
    f.stamina -= dt * (input.reeling ? 1.25 : 0.8) * (surging ? 1.3 : 1);
  }
  f.stamina = Math.max(0, f.stamina);

  // Endings.
  if (f.tension >= 1) {
    f.outcome = f.rng.chance(0.5 + f.gear.lineStrength * 0.2) ? 'snapped' : 'spat';
  } else if (f.distance <= 0.4 && f.stamina <= f.maxStamina * 0.45) {
    f.outcome = 'landed';
  } else if (f.distance >= 59) {
    f.outcome = 'escaped';
  } else if (f.elapsed > 150) {
    f.outcome = 'escaped'; // it found the reef and stayed there
  }
  return f;
}

// The tension band the HUD paints: slack / green / warning / danger.
export function tensionBand(tension) {
  if (tension < 0.18) return 'slack';
  if (tension < 0.68) return 'green';
  if (tension < 0.88) return 'warning';
  return 'danger';
}
