// Feats: the small honours of a night on the stilts, shown at dawn.

export const FEATS = [
  { id: 'first', name: 'Ikan Pertama', desc: 'Naikkan ikan pertamamu malam ini.', test: (s) => s.caught >= 1 },
  { id: 'ten', name: 'Sepuluh Ekor', desc: 'Tangkap 10 ikan dalam semalam.', test: (s) => s.caught >= 10 },
  { id: 'twenty', name: 'Keranjang Penuh', desc: 'Tangkap 20 ikan dalam semalam.', test: (s) => s.caught >= 20 },
  { id: 'heavy', name: 'Di Atas 5 Kilo', desc: 'Satu ikan seberat 5 kg atau lebih.', test: (s) => s.bestKg >= 5 },
  { id: 'monster', name: 'Raksasa Teluk', desc: 'Satu ikan seberat 10 kg atau lebih.', test: (s) => s.bestKg >= 10 },
  { id: 'variety8', name: 'Delapan Rupa', desc: '8 spesies berbeda dalam semalam.', test: (s) => s.variety >= 8 },
  { id: 'variety12', name: 'Ensiklopedia Berjalan', desc: '12 spesies berbeda dalam semalam.', test: (s) => s.variety >= 12 },
  { id: 'rich', name: 'Panen Raya', desc: 'Nilai tangkapan melewati Rp 1.000.000.', test: (s) => s.holdValue >= 1000000 },
  { id: 'squid', name: 'Tinta di Tangan', desc: 'Tangkap 5 cumi-cumi.', test: (s) => (s.bySpecies.cumi || 0) >= 5 },
  { id: 'snapper', name: 'Raja Pasar', desc: 'Tangkap kakap merah di atas 3 kg.', test: (s) => (s.bestBySpecies.kakap || 0) >= 3 },
  { id: 'shark', name: 'Sirip Hitam', desc: 'Naikkan hiu sirip hitam.', test: (s) => (s.bySpecies.hiu || 0) >= 1 },
  { id: 'legend', name: 'Legenda Hidup', desc: 'Tangkap ikan legendaris.', test: (s) => (s.bySpecies.emas || 0) + (s.bySpecies.raja || 0) >= 1 },
  { id: 'clean', name: 'Tanpa Putus', desc: 'Selesaikan malam tanpa senar putus.', test: (s) => s.nightDone && s.snapped === 0 && s.caught >= 5 },
  { id: 'patient', name: 'Sabar Menunggu', desc: 'Tangkap ikan setelah menunggu 8 detik lebih.', test: (s) => s.patientCatch },
  { id: 'quick', name: 'Refleks Kilat', desc: 'Sambar gigitan dalam 0,4 detik.', test: (s) => s.quickStrike },
  { id: 'allspots', name: 'Keliling Bagan', desc: 'Tangkap ikan di 4 spot berbeda.', test: (s) => s.spotsCaught >= 4 },
  { id: 'dawn', name: 'Sampai Fajar', desc: 'Bertahan memancing sampai pasar fajar.', test: (s) => s.nightDone },
  { id: 'quest3', name: 'Tetangga Baik', desc: 'Selesaikan 3 permintaan warga.', test: (s) => s.questsDone >= 3 },
];

export function earnedFeats(stats) {
  return FEATS.filter((f) => {
    try { return f.test(stats); } catch { return false; }
  });
}
