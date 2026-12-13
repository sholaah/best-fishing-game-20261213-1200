// Five people share this stretch of water, and each wants something from
// your night: a species for the pot, a weight for the market, a legend
// settled. Quests pay in money, bait, or gear discounts of the heart.

export const CHARACTERS = [
  { id: 'wiryo', name: 'Pak Wiryo', role: 'Penjaga bagan',
    line: 'BAGAN ini berdiri sejak ayahmu seumurmu. Jaga lampunya, ikan akan datang sendiri.' },
  { id: 'sari', name: 'Bu Sari', role: 'Pengepul pasar fajar',
    line: 'Bawa ikan segar sebelum matahari naik, Nak. Yang langka kubayar lebih.' },
  { id: 'darto', name: 'Darto', role: 'Nelayan bagan sebelah',
    line: 'Baganku lebih terang, ikanku lebih besar. Buktikan aku salah.' },
  { id: 'mbok', name: 'Mbok Nah', role: 'Juru masak warung dermaga',
    line: 'Warungku butuh baronang dan cumi malam ini. Yang segar, ya.' },
  { id: 'laode', name: 'La Ode', role: 'Pelaut tua',
    line: 'Di drop-off sana ada Raja Karang. Tiga joran patah. Kau yang keempat?' },
];

export const QUESTS = [
  { id: 'q-cumi', from: 'mbok', title: 'Cumi untuk warung',
    ask: 'Mbok Nah minta 3 ekor cumi-cumi sebelum fajar.',
    goal: { kind: 'species', speciesId: 'cumi', count: 3 }, reward: 120000 },
  { id: 'q-baronang', from: 'mbok', title: 'Baronang bakar',
    ask: 'Dua baronang untuk menu besok pagi.',
    goal: { kind: 'species', speciesId: 'baronang', count: 2 }, reward: 150000 },
  { id: 'q-berat', from: 'sari', title: 'Timbangan Bu Sari',
    ask: 'Total tangkapan malam ini minimal 12 kg.',
    goal: { kind: 'totalKg', kg: 12 }, reward: 200000 },
  { id: 'q-kakap', from: 'sari', title: 'Kakap untuk hotel',
    ask: 'Satu kakap merah di atas 2 kg, segar sampai fajar.',
    goal: { kind: 'bigFish', speciesId: 'kakap', kg: 2 }, reward: 250000 },
  { id: 'q-darto', from: 'darto', title: 'Mengalahkan Darto',
    ask: 'Nilai tangkapanmu malam ini harus melewati Rp 600.000.',
    goal: { kind: 'value', value: 600000 }, reward: 180000 },
  { id: 'q-raja', from: 'laode', title: 'Legenda drop-off',
    ask: 'Naikkan Raja Karang, atau setidaknya kerapu di atas 4 kg.',
    goal: { kind: 'bigFishAny', speciesIds: ['raja', 'kerapu'], kg: 4 }, reward: 500000 },
  { id: 'q-emas', from: 'wiryo', title: 'Ikan Emas Fajar',
    ask: 'Pak Wiryo ingin melihat Ikan Emas Fajar sekali lagi sebelum pensiun.',
    goal: { kind: 'species', speciesId: 'emas', count: 1 }, reward: 750000 },
  { id: 'q-ragam', from: 'wiryo', title: 'Delapan rupa',
    ask: 'Catat 8 spesies berbeda dalam buku tangkapanmu.',
    goal: { kind: 'variety', count: 8 }, reward: 160000 },
];

export function questProgress(quest, stats) {
  const g = quest.goal;
  switch (g.kind) {
    case 'species': return { now: stats.bySpecies[g.speciesId] || 0, need: g.count };
    case 'totalKg': return { now: Math.floor(stats.totalKg), need: g.kg };
    case 'bigFish': return { now: stats.bestBySpecies[g.speciesId] >= g.kg ? 1 : 0, need: 1 };
    case 'bigFishAny': return { now: g.speciesIds.some((id) => stats.bestBySpecies[id] >= g.kg) ? 1 : 0, need: 1 };
    case 'value': return { now: stats.holdValue, need: g.value };
    case 'variety': return { now: stats.variety, need: g.count };
    default: return { now: 0, need: 1 };
  }
}

export function questDone(quest, stats) {
  const p = questProgress(quest, stats);
  return p.now >= p.need;
}
