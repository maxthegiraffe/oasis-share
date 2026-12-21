// france.js: the Montmartre family, in impressionist brush dabs.
// Each person is painted flat into a small offscreen sheet, then repainted on stage as hundreds of short,
// slanted dabs of broken colour that drift and shimmer, over a soft underpainting. Faces stay clear and warm.
import { rig, buildParts, trace, paintFace, figureBounds, hash, rng, POSES } from './figure-rig.js';

export const palette = {
  night: '#1b2650', dusk: '#34477e', lamp: '#f6cf7a', zinc: '#8b97ad', cream: '#f3e6c8',
  ink: '#2b2342', blush: 'rgba(236,120,120,0.45)', dabs: ['#f6cf7a', '#e7a3b4', '#a9c4e8', '#c8b6e6', '#9fc79b'],
};

export const people = {
  lea: {
    key: 'lea', name: 'Lea', age: 9, H: 270, kid: true, sex: 'f',
    skin: '#f3d3b8', hair: '#e0b35c', hairStyle: 'long',
    topKind: 'sweater', top: '#a98ed1', bottomKind: 'skirt', bottom: '#2f3d7c', legs: '#efe8dc', shoes: '#b8352d',
  },
  theo: {
    key: 'theo', name: 'Theo', age: 6, H: 236, kid: true, sex: 'm',
    skin: '#f4d6bc', hair: '#cf9d4f', hairStyle: 'messy',
    topKind: 'shirt', top: '#f6f1e6', top2: '#23336f', topPat: 'breton', bottom: '#b4473a', shoes: '#3a2c28',
  },
  odette: {
    key: 'odette', name: 'Madame Odette', age: 84, H: 388, sex: 'f', old: true, stoop: 0.1,
    skin: '#efd2bd', hair: '#f3f0ea', hairStyle: 'bun', glasses: '#7a6352',
    topKind: 'coat', top: '#7c2e40', top2: '#682536', shirt: '#ece1cf',
    bottomKind: 'longskirt', bottom: '#6a5f8f', legs: '#8a7468', shoes: '#2a2222',
    acc: ['pearls'],
  },
};

export const poses = POSES;

const sheets = new Map();
function sheet(key, w, h) {
  let c = sheets.get(key);
  if (!c) { c = document.createElement('canvas'); sheets.set(key, c); }
  if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); }
  return c;
}

// The dab field for one person: fixed seeded spots in body space, so the paint sticks to the figure.
const fields = new Map();
function dabField(sp) {
  let f = fields.get(sp.key);
  if (f) return f;
  const r = rng(hash(sp.key + 'dabs'));
  const d = sp.H * 0.017;
  f = { d, list: [] };
  for (let y = -sp.H * 1.15; y < sp.H * 0.05; y += d * 0.8) {
    for (let x = -sp.H * 0.6; x < sp.H * 0.6; x += d * 0.9) {
      f.list.push({
        x: x + (r() - 0.5) * d * 0.9, y: y + (r() - 0.5) * d * 0.9,
        a: -0.75 + (r() - 0.5) * 0.9, l: 0.85 + r() * 0.6, ph: r() * 6.283,
        dl: (r() - 0.5) * 0.22, warm: r() - 0.5,
      });
    }
  }
  fields.set(sp.key, f);
  return f;
}

export function drawPerson(ctx, who, o = {}) {
  const sp = typeof who === 'string' ? people[who] : who;
  if (!sp) return;
  const { x = 0, y = 0, scale = 1, t = 0, talk = 0, pose = 'stand', facing = 1 } = o;
  const r = rig(sp, pose, t, talk);
  const parts = buildParts(r);
  const b = figureBounds(parts, 6);

  // 1. flat painting into the sheet (k px per body unit)
  const k = Math.min(1.2, Math.max(0.5, scale));
  const W = Math.ceil((b.x1 - b.x0) * k), Hh = Math.ceil((b.y1 - b.y0) * k);
  const cv = sheet(sp.key, W, Hh);
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, cv.width, cv.height);
  g.setTransform(k, 0, 0, k, -b.x0 * k, -b.y0 * k);
  for (const p of parts) {
    if (!p.pts) continue;
    g.fillStyle = p.fill;
    g.beginPath(); trace(g, p.pts, p.smooth); g.fill();
    if (p.pat === 'breton') {
      g.save(); g.beginPath(); trace(g, p.pts, p.smooth); g.clip();
      g.fillStyle = sp.top2;
      const s = r.H * 0.045;
      for (let yy = b.y0; yy < b.y1; yy += s) g.fillRect(b.x0, yy, b.x1 - b.x0, s * 0.42);
      g.restore();
    }
  }
  const img = g.getImageData(0, 0, W, Hh).data;

  // 2. on stage: soft underpainting, then the dabs
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * (facing < 0 ? -1 : 1), scale);
  ctx.globalAlpha = 0.78;
  ctx.drawImage(cv, 0, 0, W, Hh, b.x0, b.y0, W / k, Hh / k);
  ctx.globalAlpha = 1;

  const f = dabField(sp), d = f.d;
  const [hx, hy] = r.head, R2 = (r.R * 1.05) ** 2;
  for (const q of f.list) {
    if (q.x < b.x0 || q.x >= b.x1 || q.y < b.y0 || q.y >= b.y1) continue;
    const ix = ((q.x - b.x0) * k) | 0, iy = ((q.y - b.y0) * k) | 0;
    const i = (iy * W + ix) * 4;
    if (img[i + 3] < 140) continue;
    const onFace = (q.x - hx) ** 2 + (q.y - hy) ** 2 < R2;
    const sh = Math.sin(t * 1.6 + q.ph);
    const lift = 1 + q.dl + sh * 0.05;
    const warm = q.warm * 26 + sh * 6;
    const cr = Math.min(255, img[i] * lift + warm) | 0, cg = Math.min(255, img[i + 1] * lift) | 0, cb = Math.min(255, img[i + 2] * lift - warm) | 0;
    ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
    const len = d * q.l * (onFace ? 0.55 : 1), wid = d * 0.42 * (onFace ? 0.7 : 1);
    ctx.beginPath();
    ctx.ellipse(q.x + Math.sin(t * 0.9 + q.ph) * d * 0.08, q.y, len, wid, q.a + Math.sin(t * 0.7 + q.ph) * 0.12, 0, 6.2832);
    ctx.fill();
  }

  // 3. the face, painted last so it stays readable; glasses ride on it
  paintFace(ctx, r, { ink: palette.ink, blush: palette.blush, mouthIn: '#7a2b3a', tongue: '#e28b8b', lw: 0.085 });
  ctx.restore();
}

export default { people, palette, poses, drawPerson };
