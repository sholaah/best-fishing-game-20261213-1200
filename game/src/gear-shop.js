// Gear that changes the cast, and the little shop in the bagan hut.
// Rods reach farther and forgive tension; lines trade strength for stealth;
// baits decide who is interested; the lantern draws the night in.

export const RODS = [
  { id: 'bambu', name: 'Joran Bambu', price: 0, cast: 14, rodPower: 0.8,
    desc: 'Bambu warisan ayah. Lentur, jujur, pendek jangkauannya.' },
  { id: 'fiber', name: 'Joran Fiber', price: 180000, cast: 20, rodPower: 1.0,
    desc: 'Ringan dan lebih jauh. Tarikan terasa jelas di tangan.' },
  { id: 'karbon', name: 'Joran Karbon', price: 450000, cast: 27, rodPower: 1.2,
    desc: 'Kaku dan peka; mengangkat ikan besar tanpa drama.' },
  { id: 'joran-raja', name: 'Joran Sang Raja', price: 1200000, cast: 34, rodPower: 1.45,
    desc: 'Dibuat untuk satu ikan. Pak Wiryo yang memesannya dulu.' },
];

export const LINES = [
  { id: 'senar-025', name: 'Senar 0,25', price: 0, lineStrength: 0.7, stealth: 0.9,
    desc: 'Tipis dan nyaris tak terlihat. Mudah putus.' },
  { id: 'senar-035', name: 'Senar 0,35', price: 60000, lineStrength: 1.0, stealth: 0.65,
    desc: 'Seimbang untuk kebanyakan ikan bagan.' },
  { id: 'senar-050', name: 'Senar 0,50', price: 150000, lineStrength: 1.45, stealth: 0.4,
    desc: 'Kuat seperti tali jemuran. Ikan waspada melihatnya.' },
];

export const BAITS = [
  { id: 'udang', name: 'Udang Kupas', price: 8000, perPack: 10,
    desc: 'Umpan segala musim. Semua ikan kenal baunya.' },
  { id: 'cumi', name: 'Irisan Cumi', price: 12000, perPack: 10,
    desc: 'Kenyal, tidak mudah lepas. Kakap menyukainya.' },
  { id: 'ikan-kecil', name: 'Ikan Kecil Hidup', price: 20000, perPack: 6,
    desc: 'Untuk pemburu besar. Tongkol dan kerapu tak tahan.' },
  { id: 'lure', name: 'Umpan Tiruan', price: 90000, perPack: 1, reusable: true,
    desc: 'Sendok logam berkilau. Tidak habis, tapi bisa hilang.' },
  { id: 'umpan-cahaya', name: 'Umpan Bercahaya', price: 30000, perPack: 5,
    desc: 'Berpendar hijau di gelap. Cumi dan legenda mendekat.' },
];

export const LANTERNS = [
  { id: 'pelita', name: 'Pelita Minyak', price: 0, radius: 1,
    desc: 'Cahaya kecil yang setia. Ikan kecil berkumpul.' },
  { id: 'petromaks', name: 'Petromaks', price: 250000, radius: 2,
    desc: 'Terang benderang; gerombolan datang dari jauh.' },
  { id: 'lampu-surya', name: 'Lampu Surya', price: 600000, radius: 3,
    desc: 'Siang kecil di atas bagan. Seluruh teluk menoleh.' },
];

export const GEAR_SHELVES = [
  { kind: 'rod', title: 'Joran', items: RODS },
  { kind: 'line', title: 'Senar', items: LINES },
  { kind: 'lantern', title: 'Lampu', items: LANTERNS },
  { kind: 'bait', title: 'Umpan', items: BAITS },
];

export function gearStats(state) {
  const rod = RODS.find((r) => r.id === state.gear.rod) || RODS[0];
  const line = LINES.find((l) => l.id === state.gear.line) || LINES[0];
  const lantern = LANTERNS.find((l) => l.id === state.gear.lantern) || LANTERNS[0];
  return {
    rod, line, lantern,
    castDistance: rod.cast,
    rodPower: rod.rodPower,
    lineStrength: line.lineStrength,
    stealth: line.stealth,
    lanternRadius: lantern.radius,
  };
}

// Buy one item; returns a message for the HUD toast, or null if refused.
export function buyGear(state, kind, item) {
  if (state.money < item.price) return 'Uang tidak cukup.';
  if (kind === 'bait') {
    state.money -= item.price;
    state.baitStock[item.id] = (state.baitStock[item.id] || 0) + item.perPack;
    return `${item.name} +${item.perPack} masuk kotak umpan.`;
  }
  if (state.owned[kind].includes(item.id)) {
    state.gear[kind] = item.id;
    return `${item.name} dipakai.`;
  }
  state.money -= item.price;
  state.owned[kind].push(item.id);
  state.gear[kind] = item.id;
  return `${item.name} dibeli dan langsung dipakai.`;
}

export function formatRupiah(v) {
  const sign = v < 0 ? '-' : '';
  const digits = String(Math.abs(Math.round(v)));
  return `${sign}Rp ${digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}
