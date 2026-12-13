// The fourteen-plus species of these waters. Each carries its weight range,
// market price, fight character, tastes in bait and depth, the hours it
// feeds, and the silhouette the renderer draws so it looks like itself.

export const SPECIES = [
  { id: 'tembang', name: 'Tembang', latin: 'Sardinella fimbriata', kg: [0.05, 0.3], price: 18000,
    fight: { strength: 0.25, stamina: 0.3, style: 'dart' }, baits: ['udang', 'cumi'], depth: 0.15,
    hours: [18, 30], shape: { ratio: 0.30, tail: 'fork', pattern: 'plain' },
    colors: { body: '#9fc6d8', belly: '#e8f2f0', fin: '#5e8aa0', accent: '#3f6d84' },
    blurb: 'Kecil, berkilau, datang bergerombol ke cahaya lampu.' },
  { id: 'kembung', name: 'Kembung', latin: 'Rastrelliger kanagurta', kg: [0.1, 0.6], price: 35000,
    fight: { strength: 0.4, stamina: 0.45, style: 'dart' }, baits: ['udang', 'cumi', 'ikan-kecil'], depth: 0.3,
    hours: [18, 30], shape: { ratio: 0.34, tail: 'fork', pattern: 'stripes' },
    colors: { body: '#4e7f9e', belly: '#dfe9e4', fin: '#33566e', accent: '#22303a' },
    blurb: 'Punggung biru bergaris gelap; langganan pasar pagi.' },
  { id: 'belanak', name: 'Belanak', latin: 'Mugil cephalus', kg: [0.2, 1.1], price: 42000,
    fight: { strength: 0.5, stamina: 0.55, style: 'steady' }, baits: ['udang', 'umpan-cahaya'], depth: 0.2,
    hours: [18, 26], shape: { ratio: 0.32, tail: 'fork', pattern: 'plain' },
    colors: { body: '#7d9296', belly: '#e6ecea', fin: '#54686c', accent: '#c9a44a' },
    blurb: 'Mata besar, mulut kecil; menyambar umpan di permukaan.' },
  { id: 'cumi', name: 'Cumi-cumi', latin: 'Loligo duvaucelii', kg: [0.1, 0.9], price: 65000,
    fight: { strength: 0.45, stamina: 0.4, style: 'jet' }, baits: ['umpan-cahaya', 'lure'], depth: 0.35,
    hours: [19, 30], shape: { ratio: 0.36, tail: 'squid', pattern: 'spots' },
    colors: { body: '#c98a7d', belly: '#e8c4b4', fin: '#a85f52', accent: '#6e3a34' },
    blurb: 'Datang ke lampu, menyemprot tinta saat terkejut.' },
  { id: 'kerong', name: 'Kerong-kerong', latin: 'Terapon jarbua', kg: [0.15, 0.8], price: 38000,
    fight: { strength: 0.55, stamina: 0.5, style: 'steady' }, baits: ['udang', 'ikan-kecil'], depth: 0.55,
    hours: [18, 29], shape: { ratio: 0.42, tail: 'round', pattern: 'bands' },
    colors: { body: '#b8b0a0', belly: '#ece6d8', fin: '#8a7f68', accent: '#4a4234' },
    blurb: 'Bergaris cokelat melengkung; berisik saat diangkat.' },
  { id: 'baronang', name: 'Baronang', latin: 'Siganus javus', kg: [0.2, 1.2], price: 55000,
    fight: { strength: 0.6, stamina: 0.6, style: 'steady' }, baits: ['udang', 'cumi'], depth: 0.5,
    hours: [20, 30], shape: { ratio: 0.48, tail: 'round', pattern: 'spots' },
    colors: { body: '#8a9a6a', belly: '#d8dcbc', fin: '#5f6e44', accent: '#e8e4c8' },
    blurb: 'Badan pipih berbintik; duri punggungnya jangan disentuh.' },
  { id: 'tongkol', name: 'Tongkol', latin: 'Euthynnus affinis', kg: [0.5, 3.5], price: 48000,
    fight: { strength: 0.95, stamina: 0.85, style: 'run' }, baits: ['ikan-kecil', 'lure', 'cumi'], depth: 0.4,
    hours: [18, 25], shape: { ratio: 0.30, tail: 'fork', pattern: 'stripes' },
    colors: { body: '#3d6a8c', belly: '#dfe8ea', fin: '#2a4a63', accent: '#16242e' },
    blurb: 'Pelari cepat; sekali menyambar, senar menjerit.' },
  { id: 'layur', name: 'Layur', latin: 'Trichiurus lepturus', kg: [0.3, 2.2], price: 52000,
    fight: { strength: 0.7, stamina: 0.55, style: 'thrash' }, baits: ['ikan-kecil', 'umpan-cahaya'], depth: 0.6,
    hours: [21, 30], shape: { ratio: 0.13, tail: 'ribbon', pattern: 'plain' },
    colors: { body: '#c7d4d8', belly: '#eef4f4', fin: '#93a8ae', accent: '#5e767e' },
    blurb: 'Pita perak bergigi tajam; menggeliat seperti ular.' },
  { id: 'kakap', name: 'Kakap Merah', latin: 'Lutjanus campechanus', kg: [0.6, 5.5], price: 95000,
    fight: { strength: 1.05, stamina: 0.95, style: 'steady' }, baits: ['ikan-kecil', 'cumi', 'udang'], depth: 0.75,
    hours: [20, 30], shape: { ratio: 0.44, tail: 'round', pattern: 'plain' },
    colors: { body: '#c2513f', belly: '#e8a58c', fin: '#93392a', accent: '#6e2418' },
    blurb: 'Raja karang; harga pasarnya membuat nelayan tersenyum.' },
  { id: 'kerapu', name: 'Kerapu', latin: 'Epinephelus coioides', kg: [0.8, 7.0], price: 110000,
    fight: { strength: 1.2, stamina: 1.0, style: 'dive' }, baits: ['ikan-kecil', 'cumi'], depth: 0.85,
    hours: [21, 30], shape: { ratio: 0.46, tail: 'round', pattern: 'spots' },
    colors: { body: '#7a6a52', belly: '#c4b498', fin: '#574a38', accent: '#3a3022' },
    blurb: 'Mulut besar, badan berat; menarik ke lubang karang.' },
  { id: 'pari', name: 'Pari Kembang', latin: 'Neotrygon kuhlii', kg: [1.0, 8.0], price: 60000,
    fight: { strength: 1.25, stamina: 1.1, style: 'glide' }, baits: ['udang', 'ikan-kecil'], depth: 0.95,
    hours: [22, 30], shape: { ratio: 0.55, tail: 'ray', pattern: 'spots' },
    colors: { body: '#6a7d84', belly: '#d8ded8', fin: '#4c5c62', accent: '#2e3c40' },
    blurb: 'Sayap lebar di dasar pasir; melawan seperti layangan basah.' },
  { id: 'hiu', name: 'Hiu Sirip Hitam', latin: 'Carcharhinus melanopterus', kg: [2.0, 14.0], price: 70000,
    fight: { strength: 1.6, stamina: 1.35, style: 'run' }, baits: ['ikan-kecil', 'cumi'], depth: 0.65,
    hours: [23, 29], shape: { ratio: 0.30, tail: 'shark', pattern: 'plain' },
    colors: { body: '#5e707c', belly: '#e2e8e6', fin: '#3c4c56', accent: '#14181c' },
    blurb: 'Ujung siripnya hitam; tamu langka yang menguji senar.' },
  { id: 'tenggiri', name: 'Tenggiri', latin: 'Scomberomorus commerson', kg: [1.0, 9.0], price: 85000,
    fight: { strength: 1.35, stamina: 1.05, style: 'run' }, baits: ['lure', 'ikan-kecil'], depth: 0.45,
    hours: [18, 24], shape: { ratio: 0.26, tail: 'fork', pattern: 'bands' },
    colors: { body: '#5d84a0', belly: '#e4ecec', fin: '#3d5a70', accent: '#2a4254' },
    blurb: 'Bergaris vertikal, gigi silet; menyambar umpan tiruan.' },
  { id: 'emas', name: 'Ikan Emas Fajar', latin: 'legenda bagan', kg: [0.8, 3.0], price: 400000, legendary: true,
    fight: { strength: 1.1, stamina: 0.9, style: 'dart' }, baits: ['umpan-cahaya'], depth: 0.3,
    hours: [28.5, 30], shape: { ratio: 0.40, tail: 'round', pattern: 'gold' },
    colors: { body: '#e8b84a', belly: '#f7e2a0', fin: '#c98f2a', accent: '#8a5e14' },
    blurb: 'Konon hanya muncul saat fajar menyentuh air. Pak Wiryo bersumpah pernah melihatnya.' },
  { id: 'raja', name: 'Raja Karang', latin: 'legenda bagan', kg: [6.0, 18.0], price: 250000, legendary: true,
    fight: { strength: 1.9, stamina: 1.6, style: 'dive' }, baits: ['ikan-kecil'], depth: 0.9,
    hours: [24, 28], shape: { ratio: 0.48, tail: 'round', pattern: 'spots' },
    colors: { body: '#4a3a5e', belly: '#9a8ab0', fin: '#33264a', accent: '#e8b84a' },
    blurb: 'Kerapu raksasa penghuni drop-off. Tiga joran patah karenanya.' },
];

export const SPECIES_BY_ID = Object.fromEntries(SPECIES.map((s) => [s.id, s]));

// Draw one fish centred on the origin, facing right, `len` pixels long.
// `bend` curves the spine (fighting fish), `alpha` fades it into the sea.
export function drawFish(ctx, sp, len, opts = {}) {
  const { bend = 0, alpha = 1, flip = false } = opts;
  const h = len * sp.shape.ratio;
  ctx.save();
  ctx.globalAlpha = alpha;
  if (flip) ctx.scale(-1, 1);
  ctx.rotate(bend * 0.35);
  const c = sp.colors;

  if (sp.shape.tail === 'squid') return drawSquid(ctx, sp, len, h);
  if (sp.shape.tail === 'ray') return drawRay(ctx, sp, len, h);

  // Tail fin behind the body.
  ctx.fillStyle = c.fin;
  ctx.beginPath();
  const tx = -len * 0.42;
  if (sp.shape.tail === 'fork') {
    ctx.moveTo(tx, 0);
    ctx.lineTo(tx - len * 0.22, -h * 0.62);
    ctx.lineTo(tx - len * 0.13, 0);
    ctx.lineTo(tx - len * 0.22, h * 0.62);
  } else if (sp.shape.tail === 'shark') {
    ctx.moveTo(tx, 0);
    ctx.lineTo(tx - len * 0.20, -h * 0.95);
    ctx.lineTo(tx - len * 0.10, -h * 0.05);
    ctx.lineTo(tx - len * 0.16, h * 0.55);
  } else if (sp.shape.tail === 'ribbon') {
    ctx.moveTo(tx, -h * 0.3);
    ctx.quadraticCurveTo(tx - len * 0.3, bend * len * 0.2, tx - len * 0.42, h * 0.1);
    ctx.quadraticCurveTo(tx - len * 0.2, h * 0.35, tx, h * 0.3);
  } else {
    ctx.moveTo(tx, -h * 0.18);
    ctx.quadraticCurveTo(tx - len * 0.24, -h * 0.55, tx - len * 0.20, 0);
    ctx.quadraticCurveTo(tx - len * 0.24, h * 0.55, tx, h * 0.18);
  }
  ctx.closePath();
  ctx.fill();

  // Body: a tapered lens, fuller toward the head.
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, c.body);
  grad.addColorStop(0.55, c.body);
  grad.addColorStop(1, c.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.bezierCurveTo(len * 0.28, -h * 0.58, -len * 0.18, -h * 0.5, tx, -h * 0.10);
  ctx.lineTo(tx, h * 0.10);
  ctx.bezierCurveTo(-len * 0.18, h * 0.5, len * 0.28, h * 0.58, len * 0.5, 0);
  ctx.closePath();
  ctx.fill();

  // Pattern clipped to the body.
  ctx.save();
  ctx.clip();
  if (sp.shape.pattern === 'stripes') {
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = Math.max(1.5, len * 0.018);
    ctx.globalAlpha = alpha * 0.55;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(len * (0.32 - i * 0.13), -h * 0.5);
      ctx.quadraticCurveTo(len * (0.24 - i * 0.13), 0, len * (0.30 - i * 0.13), h * 0.5);
      ctx.stroke();
    }
  } else if (sp.shape.pattern === 'bands') {
    ctx.fillStyle = c.accent;
    ctx.globalAlpha = alpha * 0.4;
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(len * (0.30 - i * 0.12), -h * 0.55, len * 0.045, h * 1.1);
    }
  } else if (sp.shape.pattern === 'spots') {
    ctx.fillStyle = c.accent;
    ctx.globalAlpha = alpha * 0.5;
    const spots = [[0.3, -0.2], [0.12, 0.12], [-0.02, -0.28], [-0.16, 0.05], [0.22, 0.3], [-0.3, -0.12], [0.05, -0.05]];
    for (const [sx, sy] of spots) {
      ctx.beginPath();
      ctx.arc(len * sx, h * sy, len * 0.035, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.shape.pattern === 'gold') {
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = Math.max(1.2, len * 0.014);
    ctx.globalAlpha = alpha * 0.6;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(len * (0.25 - i * 0.16), 0, h * 0.42, -1.1, 1.1);
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.globalAlpha = alpha;

  // Dorsal fin (tall triangle for the shark, low ridge for the rest).
  ctx.fillStyle = c.fin;
  ctx.beginPath();
  if (sp.shape.tail === 'shark') {
    ctx.moveTo(len * 0.05, -h * 0.42);
    ctx.quadraticCurveTo(-len * 0.02, -h * 1.05, -len * 0.16, -h * 0.40);
  } else {
    ctx.moveTo(len * 0.18, -h * 0.46);
    ctx.quadraticCurveTo(-len * 0.05, -h * 0.78, -len * 0.28, -h * 0.34);
  }
  ctx.closePath();
  ctx.fill();
  if (sp.id === 'hiu') { // black tip, its namesake
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    ctx.moveTo(-len * 0.015, -h * 0.88);
    ctx.quadraticCurveTo(-len * 0.02, -h * 1.05, -len * 0.10, -h * 0.72);
    ctx.closePath();
    ctx.fill();
  }

  // Pectoral fin, gill curve, eye, mouth.
  ctx.fillStyle = c.fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.22, h * 0.12);
  ctx.quadraticCurveTo(len * 0.05, h * 0.55, -len * 0.04, h * 0.30);
  ctx.quadraticCurveTo(len * 0.08, h * 0.10, len * 0.22, h * 0.12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,20,26,0.35)';
  ctx.lineWidth = Math.max(1, len * 0.012);
  ctx.beginPath();
  ctx.arc(len * 0.30, 0, h * 0.40, -1.15, 1.15);
  ctx.stroke();
  ctx.fillStyle = '#10181e';
  ctx.beginPath();
  ctx.arc(len * 0.38, -h * 0.14, Math.max(1.6, len * 0.028), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(len * 0.39, -h * 0.17, Math.max(0.7, len * 0.011), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSquid(ctx, sp, len, h) {
  const c = sp.colors;
  // Tentacles trailing left, mantle to the right.
  ctx.strokeStyle = c.fin;
  ctx.lineWidth = Math.max(1.5, len * 0.03);
  ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(-len * 0.05, i * h * 0.10);
    ctx.quadraticCurveTo(-len * 0.32, i * h * 0.22, -len * 0.5, i * h * 0.30 + Math.sin(i * 2.1) * h * 0.08);
    ctx.stroke();
  }
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, c.body);
  grad.addColorStop(1, c.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(len * 0.52, 0);
  ctx.bezierCurveTo(len * 0.30, -h * 0.55, -len * 0.02, -h * 0.42, -len * 0.08, 0);
  ctx.bezierCurveTo(-len * 0.02, h * 0.42, len * 0.30, h * 0.55, len * 0.52, 0);
  ctx.fill();
  ctx.fillStyle = c.fin; // side fins
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(len * 0.34, s * h * 0.30);
    ctx.quadraticCurveTo(len * 0.52, s * h * 0.72, len * 0.20, s * h * 0.48);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = c.accent;
  ctx.globalAlpha *= 0.5;
  for (const [sx, sy] of [[0.3, -0.15], [0.15, 0.18], [0.05, -0.25], [0.38, 0.1]]) {
    ctx.beginPath();
    ctx.arc(len * sx, h * sy, len * 0.03, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawRay(ctx, sp, len, h) {
  const c = sp.colors;
  // Whip tail.
  ctx.strokeStyle = c.fin;
  ctx.lineWidth = Math.max(1.5, len * 0.022);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-len * 0.3, 0);
  ctx.quadraticCurveTo(-len * 0.55, h * 0.25, -len * 0.72, h * 0.05);
  ctx.stroke();
  // Diamond wings.
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, c.body);
  grad.addColorStop(1, c.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(len * 0.45, 0);
  ctx.quadraticCurveTo(len * 0.05, -h * 0.95, -len * 0.35, 0);
  ctx.quadraticCurveTo(len * 0.05, h * 0.95, len * 0.45, 0);
  ctx.fill();
  ctx.fillStyle = c.accent;
  ctx.globalAlpha *= 0.45;
  for (const [sx, sy] of [[0.2, -0.3], [0.05, 0.35], [-0.1, -0.2], [0.28, 0.15], [-0.2, 0.1]]) {
    ctx.beginPath();
    ctx.arc(len * sx, h * sy, len * 0.032, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = Math.min(1, ctx.globalAlpha * 2);
  ctx.fillStyle = '#10181e';
  ctx.beginPath();
  ctx.arc(len * 0.34, -h * 0.12, Math.max(1.6, len * 0.026), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
