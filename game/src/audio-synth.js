// All sound is synthesised: waves under the stilts, creaking wood, the
// reel's clicks, splashes, and a far-off gamelan from the shore warung.

let ctx = null;
let master = null;
let ambientOn = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, dur, { type = 'sine', gain = 0.15, slide = null, delay = 0 } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, { gain = 0.2, filterFreq = 900, delay = 0 } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

export const sfx = {
  cast() { noiseBurst(0.35, { gain: 0.10, filterFreq: 1600 }); },
  splash(big = false) {
    noiseBurst(big ? 0.7 : 0.4, { gain: big ? 0.32 : 0.18, filterFreq: big ? 600 : 900 });
    tone(big ? 180 : 260, 0.25, { gain: 0.06, slide: 90 });
  },
  nibble() { tone(720, 0.07, { type: 'triangle', gain: 0.05 }); },
  bite() { tone(980, 0.12, { type: 'triangle', gain: 0.14 }); tone(1470, 0.16, { type: 'triangle', gain: 0.12, delay: 0.07 }); },
  strike() { noiseBurst(0.18, { gain: 0.16, filterFreq: 2200 }); },
  reelClick() { tone(1900 + Math.random() * 500, 0.03, { type: 'square', gain: 0.025 }); },
  creak() { tone(120 + Math.random() * 60, 0.4, { type: 'sawtooth', gain: 0.018, slide: 80 }); },
  snap() { noiseBurst(0.12, { gain: 0.3, filterFreq: 3000 }); tone(1400, 0.2, { gain: 0.1, slide: 300 }); },
  catchJingle(legendary = false) {
    const notes = legendary ? [523, 659, 784, 1047, 1319] : [523, 659, 784];
    notes.forEach((n, i) => tone(n, 0.5, { type: 'triangle', gain: 0.11, delay: i * 0.11 }));
  },
  coin() { tone(1568, 0.1, { type: 'square', gain: 0.05 }); tone(2093, 0.18, { type: 'square', gain: 0.05, delay: 0.06 }); },
  quest() { [392, 523, 659].forEach((n, i) => tone(n, 0.4, { type: 'triangle', gain: 0.09, delay: i * 0.09 })); },
  gamelan() {
    // A metallophone phrase drifting from the shore, pelog-ish intervals.
    const scale = [262, 294, 349, 392, 466, 523];
    let t = 0;
    for (let i = 0; i < 5; i++) {
      tone(scale[Math.floor(Math.random() * scale.length)], 1.4, { type: 'sine', gain: 0.035, delay: t });
      t += 0.42 + Math.random() * 0.3;
    }
  },
};

// Looping waves + occasional creaks and gamelan, started on first input.
export function startAmbient() {
  if (!ctx || ambientOn) return;
  ambientOn = true;
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.97 + white * 0.03; // brown-ish
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const g = ctx.createGain();
  g.gain.value = 0.16;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.07;
  lfo.connect(lfoGain).connect(g.gain);
  src.connect(filter).connect(g).connect(master);
  src.start();
  lfo.start();
  setInterval(() => { if (Math.random() < 0.5) sfx.creak(); }, 7000);
  setInterval(() => { if (Math.random() < 0.6) sfx.gamelan(); }, 16000);
}
