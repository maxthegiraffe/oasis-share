// korea.js: the Seoul family, in hanji paper layers and minhwa folk painting.
// Every body part is a sheet of soft pastel mulberry paper: deckled edges, a little fibre in it, a soft shadow
// where it lies on the sheet below, and a thin, slightly off-register ink line like a folk painting.
import { rig, buildParts, trace, paintFace, hash, rng, POSES } from './figure-rig.js';

export const palette = {
  paper: '#f4ecdc', ink: '#4a382c', shadow: 'rgba(92,66,40,0.28)', blush: 'rgba(238,128,128,0.5)',
  pastels: ['#f3d27a', '#e9897a', '#8fa3c4', '#9cc5b0', '#f1b7b4', '#c9b8de', '#e9dcc0'],
  night: '#2f3a5c', lamp: '#f7d58a',
};

export const people = {
  minho: {
    key: 'minho', name: 'Harabeoji Min-ho', age: 78, H: 398, sex: 'm', old: true, stoop: 0.07,
    skin: '#efcfae', hair: '#d4d0c8', hairStyle: 'short',
    topKind: 'cardigan', top: '#8a9cbb', top2: '#7a8cab', shirt: '#efe6d4', shirtPat: 'check', shirt2: '#c98a8e',
    bottom: '#b8a587', shoes: '#6d5a48',
  },
  jun: {
    key: 'jun', name: 'Jun', age: 10, H: 272, kid: true, sex: 'm',
    skin: '#f2d2b2', hair: '#4a3427', hairStyle: 'messy',
    topKind: 'hoodie', top: '#e0796b', top2: '#ca6a5d', bottom: '#86a2c8', shoes: '#f5f1ea',
  },
  seoyeon: {
    key: 'seoyeon', name: 'Seo-yeon', age: 6, H: 232, kid: true, sex: 'f',
    skin: '#f4d6b8', hair: '#2f2522', hairStyle: 'bob',
    topKind: 'pajama', top: '#f7da86', top2: '#fff4d2', topPat: 'dots', bottom: '#f7da86', bottomPat: 'dots',
    shoes: '#f2a7a6',
    hat: { kind: 'giraffe', color: '#f0c04c', color2: '#9b6a3e', color3: '#e5a83c' },
  },
  dohyun: {
    key: 'dohyun', name: 'Do-hyun', age: 10, H: 276, kid: true, sex: 'm', wide: 1.04,
    skin: '#f3d7bb', hair: '#1f1b1a', hairStyle: 'neat',
    topKind: 'puffer', top: '#55649c', top2: '#43528a', topPat: 'quilt', bottom: '#3d3d4b', shoes: '#ffffff',
    acc: ['headphones'], accColor: '#f6f5f0',
  },
};

export const poses = POSES;

const fibreCache = new WeakMap();
function fibre(ctx) {
  let p = fibreCache.get(ctx);
  if (p) return p;
  const c = document.createElement('canvas');
  c.width = c.height = 160;
  const g = c.getContext('2d');
  const r = rng(0.37);
  for (let i = 0; i < 90; i++) {
    const x = r() * 160, y = r() * 160, a = r() * Math.PI, l = 6 + r() * 22;
    g.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(120,90,60,0.1)';
    g.lineWidth = 0.6 + r() * 0.8;
    g.beginPath(); g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + (r() - 0.5) * 6, y + Math.sin(a) * l * 0.5 + (r() - 0.5) * 6, x + Math.cos(a) * l, y + Math.sin(a) * l);
    g.stroke();
  }
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${0.12 + r() * 0.2})`; g.fillRect(r() * 160, r() * 160, 1.2, 1.2); }
  p = ctx.createPattern(c, 'repeat');
  fibreCache.set(ctx, p);
  return p;
}

// Deckle: nudge each point a little, the same way every frame.
function deckle(pts, seed, amt) {
  const r = rng(seed);
  return pts.map(([x, y]) => [x + (r() - 0.5) * amt, y + (r() - 0.5) * amt]);
}

function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const f = v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

function pattern(ctx, p, r) {
  const H = r.H;
  ctx.save();
  ctx.beginPath(); trace(ctx, p.pts, p.smooth); ctx.clip();
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of p.pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  if (p.pat === 'check') {
    const s = H * 0.02;
    ctx.strokeStyle = r.sp.shirt2; ctx.globalAlpha = 0.55; ctx.lineWidth = s * 0.28;
    for (let x = x0; x < x1; x += s) { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); }
    for (let y = y0; y < y1; y += s) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }
  } else if (p.pat === 'quilt') {
    const s = H * 0.07;
    for (let y = y0; y < y1; y += s) {          // each quilted tube: light on top, shaded under
      const g = ctx.createLinearGradient(0, y, 0, y + s);
      g.addColorStop(0, 'rgba(255,255,255,0.28)'); g.addColorStop(0.55, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(20,30,70,0.3)');
      ctx.fillStyle = g; ctx.fillRect(x0, y, x1 - x0, s);
    }
    ctx.strokeStyle = r.sp.top2; ctx.lineWidth = H * 0.008;
    for (let y = y0 + s * 0.7; y < y1; y += s) {
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo((x0 + x1) / 2, y + s * 0.18, x1, y); ctx.stroke();
    }
  } else if (p.pat === 'dots') {
    const s = H * 0.04, rr = rng(hash(p.id));
    ctx.fillStyle = r.sp.top2;
    for (let y = y0; y < y1; y += s) for (let x = x0 + ((y / s) % 2) * s * 0.5; x < x1; x += s) {
      ctx.beginPath(); ctx.arc(x + rr() * 2, y + rr() * 2, s * 0.17, 0, Math.PI * 2); ctx.fill();
    }
  } else if (p.pat === 'spots') {
    const rr = rng(0.71), s = r.R * 0.42;
    ctx.fillStyle = '#b57c44';
    for (let y = y0; y < y1; y += s) for (let x = x0; x < x1; x += s) {
      ctx.beginPath(); trace(ctx, deckle([[0, -1], [0.9, -0.4], [0.8, 0.6], [-0.2, 0.9], [-0.9, 0.2]].map(([a, b]) => [x + rr() * s * 0.4 + a * s * 0.26, y + rr() * s * 0.4 + b * s * 0.24]), rr(), s * 0.08));
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawPerson(ctx, who, o = {}) {
  const sp = typeof who === 'string' ? people[who] : who;
  if (!sp) return;
  const { x = 0, y = 0, scale = 1, t = 0, talk = 0, pose = 'stand', facing = 1 } = o;
  const r = rig(sp, pose, t, talk);
  const parts = buildParts(r);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * (facing < 0 ? -1 : 1), scale);
  const m = ctx.getTransform();
  const px = Math.hypot(m.a, m.b);                 // device px per unit, for shadow sizes
  const fib = fibre(ctx);
  const base = hash(sp.key);

  for (const p of parts) {
    if (p.id === 'FACE') {
      paintFace(ctx, r, { ink: palette.ink, blush: palette.blush, mouthIn: '#8a3b3b', tongue: '#e58f86', lw: 0.08 });
      continue;
    }
    if (p.id === 'glasses') continue;
    const pts = deckle(p.pts, base + hash(p.id) * 0.5, r.H * 0.005);
    // the sheet, lying on the one below
    ctx.save();
    ctx.shadowColor = palette.shadow;
    ctx.shadowBlur = 3.5 * px;
    ctx.shadowOffsetX = 1.2 * px * (facing < 0 ? -1 : 1);
    ctx.shadowOffsetY = 1.8 * px;
    const g = ctx.createLinearGradient(0, r.head[1] - r.R, 0, 0);
    g.addColorStop(0, shade(p.fill, 0.1)); g.addColorStop(1, shade(p.fill, -0.05));
    ctx.fillStyle = g;
    ctx.beginPath(); trace(ctx, pts, p.smooth); ctx.fill();
    ctx.restore();
    if (p.pat) pattern(ctx, { ...p, pts }, r);
    // fibre in the paper
    ctx.save();
    ctx.beginPath(); trace(ctx, pts, p.smooth); ctx.clip();
    ctx.fillStyle = fib; ctx.globalAlpha = 0.9;
    ctx.fillRect(r.hip[0] - r.H, -r.H * 1.4, r.H * 2, r.H * 1.6);
    ctx.restore();
    // minhwa ink line, a hair off register
    if (p.kind !== 'acc' || p.id.startsWith('phone')) {
      ctx.save();
      ctx.translate(0.7, 0.5);
      ctx.strokeStyle = 'rgba(74,56,44,0.55)'; ctx.lineWidth = 1.1 / Math.max(scale, 0.4) * Math.max(scale, 0.4);
      ctx.beginPath(); trace(ctx, pts, p.smooth); ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
}

export default { people, palette, poses, drawPerson };
