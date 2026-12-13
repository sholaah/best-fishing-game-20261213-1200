// Casting and the waiting game: the arc of the lure, the bobber's language
// of nibbles, and the one dip that means strike now.

import { clamp } from './random.js';
import { rollBite, biteWaitSeconds } from './fishing-spots.js';

// A cast in flight: from rod tip to splash point, simple projectile.
export function startCast(fromX, fromY, targetX, waterY, power) {
  const flight = 0.55 + power * 0.5;
  return {
    t: 0, flight, fromX, fromY, targetX, waterY,
    x: fromX, y: fromY, done: false,
  };
}

export function stepCast(cast, dt) {
  cast.t += dt;
  const p = clamp(cast.t / cast.flight, 0, 1);
  cast.x = cast.fromX + (cast.targetX - cast.fromX) * p;
  const arc = Math.sin(p * Math.PI) * (90 + Math.abs(cast.targetX - cast.fromX) * 0.22);
  cast.y = cast.fromY + (cast.waterY - cast.fromY) * p - arc;
  cast.done = p >= 1;
  return cast;
}

// The waiting state after splashdown. Nibbles tease; one true bite dips the
// bobber under with a splash ring. Strike on a nibble and you spook the fish.
export function startWait(rng, ctx) {
  return {
    ctx,
    species: rollBite(rng, ctx),       // who is circling, if anyone
    timer: biteWaitSeconds(rng, ctx),  // until the next signal
    nibblesLeft: rng.int(0, 3),
    signal: 'calm',                    // calm | nibble | bite
    signalTimer: 0,
    biteWindow: 0,                     // seconds left to strike
    waited: 0,
    spooked: false,
    rng,
  };
}

// Returns events: 'nibble' | 'bite' | 'missed' | 'quiet' (nothing coming).
export function stepWait(wait, dt) {
  wait.waited += dt;
  if (wait.signal === 'bite') {
    wait.biteWindow -= dt;
    if (wait.biteWindow <= 0) {
      wait.signal = 'calm';
      wait.species = null;
      return 'missed';
    }
    return null;
  }
  if (wait.signal === 'nibble') {
    wait.signalTimer -= dt;
    if (wait.signalTimer <= 0) wait.signal = 'calm';
    return null;
  }
  wait.timer -= dt;
  if (wait.timer > 0) return null;
  if (!wait.species) return 'quiet';
  if (wait.nibblesLeft > 0) {
    wait.nibblesLeft -= 1;
    wait.signal = 'nibble';
    wait.signalTimer = 0.45;
    wait.timer = wait.rng.range(0.9, 2.6);
    return 'nibble';
  }
  wait.signal = 'bite';
  // Bigger, warier fish give you less time; stealthy line buys a breath.
  const wariness = clamp(wait.species.kg[1] / 8, 0, 0.5);
  wait.biteWindow = 1.15 - wariness + (wait.ctx.stealth || 0.5) * 0.35;
  return 'bite';
}

// Striking: true only on the real bite. Early strikes spook the fish away.
export function strike(wait) {
  if (wait.signal === 'bite' && wait.species) {
    return { hooked: true, species: wait.species, waited: wait.waited, windowLeft: wait.biteWindow };
  }
  wait.spooked = true;
  wait.species = null;
  return { hooked: false, spooked: true };
}
