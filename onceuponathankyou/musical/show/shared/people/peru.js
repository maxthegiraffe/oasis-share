// peru.js: the Sacred Valley family, in Andean textile.
// Each person is woven: drawn at low resolution onto a grid of cells, every cell snapped to the person's own
// yarn colours, tocapu-style bands stepped into the cloth, the face picked out stitch by stitch, then blown up crisp
// with a warp-and-weft texture on every cell. The grid is aligned to the stage, so people sit on the scene's weave.
import { rig, buildParts, trace, faceAnchors, figureBounds, hash, POSES } from './figure-rig.js';

export const palette = {
  red: '#c8282e', orange: '#e46a2a', magenta: '#c2347e', gold: '#f0b43a', green: '#1f6b4f', cream: '#f4e2c0',
  earth: '#5a3524', night: '#2a1630', ink: '#2a140f', cell: 4.0,   // cell size in stage units at scale 1
};

export const people = {
  rosa: {
    key: 'rosa', name: 'Abuela Rosa', age: 70, H: 390, sex: 'f', old: true, stoop: 0.06,
    skin: '#c48a60', hair: '#cdc8c2', hairStyle: 'bun',
    topKind: 'cardigan', top: '#c2347e', top2: '#a52a69', shirt: '#f4e2c0',
    bottomKind: 'pollera', bottom: '#1f6b4f', bottomPat: 'tocapu', legs: '#b07a52', shoes: '#3a2418',
    acc: ['manta'], manta: '#e46a2a', manta2: '#f0b43a',
  },
  killa: {
    key: 'killa', name: 'Killa', age: 8, H: 262, kid: true, sex: 'f',
    skin: '#c99068', hair: '#23150f', hairStyle: 'braids', ribbon: '#f0b43a',
    topKind: 'sweater', top: '#e06a8e', topPat: 'knit', top2: '#f4e2c0',
    bottomKind: 'pollera', bottom: '#e9a43a', bottomPat: 'tocapu', legs: '#b67e55', shoes: '#4a2418',
    hat: { kind: 'chullo', color: '#c8282e', color2: '#f4e2c0', lift: 0.12 },
  },
  inti: {
    key: 'inti', name: 'Inti', age: 5, H: 222, kid: true, sex: 'm',
    skin: '#c89068', hair: '#23150f', hairStyle: 'messy',
    topKind: 'sweater', top: '#1f7a55', topPat: 'knit', top2: '#f0b43a', bottom: '#6a4130', shoes: '#2a1810',
    hat: { kind: 'chullo', color: '#2f62b8', color2: '#f4e2c0', lift: 0.12 },
  },
};

export const poses = POSES;

const cache = new Map();
function canvasFor(key, w, h) {
  let c = cache.get(key);
  if (!c) { c = document.createElement('canvas'); cache.set(key, c); }
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  return c;
}

const rgbOf = hex => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };

// Stepped tocapu bands, drawn cell by cell inside a part (g is in cell units).
function band(g, p, kind, c1, c2) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of p.pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
  g.save(); g.beginPath(); trace(g, p.pts, p.smooth); g.clip();
  if (kind === 'tocapu') {           // hem: a line, a row of stepped diamonds, a line
    const by = y1 - 6;
    g.fillStyle = c1; g.fillRect(x0, by - 1, x1 - x0, 1); g.fillRect(x0, by + 5, x1 - x0, 1);
    for (let x = x0; x < x1; x++) {
      const m = ((x % 6) + 6) % 6, h = m < 3 ? m : 6 - m;
      g.fillStyle = (Math.floor(x / 6) % 2) ? c1 : c2;
      g.fillRect(x, by + 2 - h, 1, 1 + 2 * h > 5 ? 5 : 1 + 2 * h);
    }
    g.fillStyle = c2; g.fillRect(x0, by - 4, x1 - x0, 1);
  } else if (kind === 'knit') {      // a zigzag band across the chest
    const by = Math.round(y0 + (y1 - y0) * 0.36);
    g.fillStyle = c1; g.fillRect(x0, by - 2, x1 - x0, 1); g.fillRect(x0, by + 2, x1 - x0, 1);
    for (let x = x0; x < x1; x++) { const m = ((x % 4) + 4) % 4; g.fillRect(x, by - 1 + (m < 2 ? m : 3 - m), 1, 1); }
  } else if (kind === 'manta') {     // warp stripes
    for (let y = y0, i = 0; y < y1; y += 2, i++) { g.fillStyle = [c1, c2, palette.green, c2][i % 4]; g.fillRect(x0, y, x1 - x0, 1); }
  } else if (kind === 'chullo') {    // bands with stitched dots
    for (let y = y0 + 2, i = 0; y < y1; y += 3, i++) {
      g.fillStyle = c2;
      if (i % 2) g.fillRect(x0, y, x1 - x0, 1);
      else for (let x = x0 + (i % 4 ? 1 : 0); x < x1; x += 3) g.fillRect(x, y, 1, 1);
    }
  } else if (kind === 'chulloFlap') {
    for (let y = y0; y < y1; y += 2) { g.fillStyle = c2; g.fillRect(x0, y, x1 - x0, 1); }
  } else if (kind === 'band') {
    for (let x = x0; x < x1; x++) { g.fillStyle = x % 2 ? c1 : palette.red; g.fillRect(x, y0, 1, y1 - y0); }
  }
  g.restore();
}

export function drawPerson(ctx, who, o = {}) {
  const sp = typeof who === 'string' ? people[who] : who;
  if (!sp) return;
  const { x = 0, y = 0, scale = 1, t = 0, talk = 0, pose = 'stand', facing = 1 } = o;
  const r = rig(sp, pose, t, talk);
  const parts = buildParts(r);
  const cell = palette.cell;                       // body units per cell
  const b = figureBounds(parts, cell * 2);
  const cx0 = Math.floor(b.x0 / cell), cy0 = Math.floor(b.y0 / cell);
  const cols = Math.ceil(b.x1 / cell) - cx0, rows = Math.ceil(b.y1 / cell) - cy0;

  // 1. weave at one pixel per cell
  const lo = canvasFor(sp.key + ':lo', cols, rows);
  const g = lo.getContext('2d', { willReadFrequently: true });
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cols, rows);
  g.setTransform(1 / cell, 0, 0, 1 / cell, -cx0, -cy0);
  const yarns = new Set([palette.ink, '#e8857a', '#8e2b2b', palette.cream]);
  const cellPts = pts => pts.map(([px, py]) => [px / cell - cx0, py / cell - cy0]);
  for (const p of parts) {
    if (!p.pts) continue;
    yarns.add(p.fill);
    g.fillStyle = p.fill;
    g.beginPath(); trace(g, p.pts, p.smooth); g.fill();
    if (p.pat) {
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
      const c1 = p.pat === 'manta' ? sp.manta2 : p.pat === 'tocapu' ? palette.gold : p.pat === 'knit' ? (sp.top2 || palette.cream) : (p.pat2 || palette.cream);
      const c2 = p.pat === 'tocapu' ? (sp.bottom === palette.green ? palette.red : palette.magenta) : palette.red;
      yarns.add(c1); yarns.add(c2); yarns.add(palette.green); yarns.add(palette.red);
      band(g, { ...p, pts: cellPts(p.pts) }, p.pat, c1, c2);
      g.restore();
    }
  }
  // snap every cell to a yarn: no in-between colours, no half cells
  const yarn = [...yarns].filter(Boolean).map(rgbOf);
  const id = g.getImageData(0, 0, cols, rows), d = id.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 110) { d[i + 3] = 0; continue; }
    let best = 0, bd = 1e9;
    for (let j = 0; j < yarn.length; j++) {
      const [a, bb, c] = yarn[j], e = (d[i] - a) ** 2 + (d[i + 1] - bb) ** 2 + (d[i + 2] - c) ** 2;
      if (e < bd) { bd = e; best = j; }
    }
    d[i] = yarn[best][0]; d[i + 1] = yarn[best][1]; d[i + 2] = yarn[best][2]; d[i + 3] = 255;
  }

  // 2. the face, stitch by stitch
  const fa = faceAnchors(r), f = r.face;
  const at = p => [Math.round(p[0] / cell - cx0 - 0.5), Math.round(p[1] / cell - cy0 - 0.5)];
  const put = (cx, cy, rgb) => { if (cx < 0 || cy < 0 || cx >= cols || cy >= rows) return; const i = (cy * cols + cx) * 4; if (!d[i + 3]) return; d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; };
  const ink = rgbOf(palette.ink), blush = rgbOf('#e8857a'), mouthIn = rgbOf('#8e2b2b');
  const tall = r.kid ? 2 : 1;
  for (const [ei, e] of [fa.eyeL, fa.eyeR].entries()) {
    const [ex, ey] = at(e);
    const lx = f.look[1] < -0.3 ? -1 : f.look[1] > 0.3 ? 1 : 0;
    if (f.eyes === 'happy') { put(ex - 1, ey, ink); put(ex, ey - 1, ink); put(ex + 1, ey, ink); }
    else if (f.eyeOpen < 0.35 || f.eyes === 'soft') { put(ex - 1, ey, ink); put(ex, ey, ink); put(ex + 1, ey, ink); }
    else {
      const oy = ey + (lx > 0 ? 1 : lx < 0 ? -1 : 0) - (tall > 1 ? 1 : 0);
      const ex0 = ex - (r.kid ? 1 : 0) + (ei && r.kid ? 1 : 0);
      for (let k = 0; k < tall; k++) for (let w = 0; w < (r.kid ? 2 : 1); w++) put(ex0 + w, oy + k, ink);
      if (r.kid) put(ex0, oy, rgbOf(palette.cream));   // a glint
    }
    if (f.brow === 'sad') { put(ex + (ei ? -1 : 1), ey - 3, ink); put(ex + (ei ? 0 : 0), ey - 2 - 1, ink); }
    else if (f.brow === 'up' && !sp.hat) { put(ex - 1, ey - 3, ink); put(ex, ey - 4, ink); put(ex + 1, ey - 3, ink); }
  }
  for (const c of [fa.cheekL, fa.cheekR]) { const [qx, qy] = at(c); put(qx, qy, blush); }
  const [mx, my] = at(fa.mouth);
  if (f.talk > 0.02) {
    const h = 1 + Math.round(f.talk * (r.kid ? 1.6 : 2));
    for (let yy = 0; yy < h; yy++) for (let xx = -1; xx <= 1; xx++) put(mx + xx, my + yy, (yy === h - 1 && h > 1 && xx === 0) ? blush : mouthIn);
  } else if (f.smile > 0.2) { put(mx - 1, my - 1, ink); put(mx, my, ink); put(mx + 1, my - 1, ink); }
  else if (f.smile < -0.2) { put(mx - 1, my + 1, ink); put(mx, my, ink); put(mx + 1, my + 1, ink); }
  else { put(mx, my, ink); put(mx + 1, my, ink); }
  g.putImageData(id, 0, 0);

  // 3. blow it up crisp and lay a warp-and-weft texture on each cell
  const m = ctx.getTransform();
  const kpx = Math.max(3, Math.min(10, Math.round(cell * scale * Math.hypot(m.a, m.b))));
  const hi = canvasFor(sp.key + ':hi', cols * kpx, rows * kpx);
  const h2 = hi.getContext('2d');
  h2.setTransform(1, 0, 0, 1, 0, 0);
  h2.clearRect(0, 0, hi.width, hi.height);
  h2.imageSmoothingEnabled = false;
  h2.drawImage(lo, 0, 0, cols, rows, 0, 0, cols * kpx, rows * kpx);
  h2.globalCompositeOperation = 'source-atop';
  h2.fillStyle = weave(h2, kpx);
  h2.fillRect(0, 0, hi.width, hi.height);
  h2.globalCompositeOperation = 'source-over';

  ctx.save();
  // stay on the stage's weave: snap the figure origin to whole cells
  const step = cell * scale;
  ctx.translate(Math.round(x / step) * step, Math.round(y / step) * step);
  ctx.scale(scale * (facing < 0 ? -1 : 1), scale);
  const was = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  // a faint woven shadow on the ground
  ctx.fillStyle = 'rgba(40,10,20,0.25)';
  ctx.fillRect(Math.floor(r.hip[0] / cell - 7) * cell, -cell * 0.5, cell * 14, cell);
  ctx.drawImage(hi, 0, 0, cols * kpx, rows * kpx, cx0 * cell, cy0 * cell, cols * cell, rows * cell);
  ctx.imageSmoothingEnabled = was;
  ctx.restore();
}

const weaves = new Map();
function weave(g, k) {
  if (weaves.has(k)) return weaves.get(k);
  const c = document.createElement('canvas');
  c.width = c.height = k * 2;
  const w = c.getContext('2d');
  // over-under: two horizontal-thread cells and two vertical-thread cells
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const ox = i * k, oy = j * k, horiz = (i + j) % 2 === 0;
    w.fillStyle = 'rgba(255,240,210,0.22)';
    if (horiz) w.fillRect(ox, oy + 1, k, Math.max(1, k * 0.3));
    else w.fillRect(ox + 1, oy, Math.max(1, k * 0.3), k);
    w.fillStyle = 'rgba(30,8,8,0.28)';
    if (horiz) w.fillRect(ox, oy + k - 1, k, 1); else w.fillRect(ox + k - 1, oy, 1, k);
  }
  const p = g.createPattern(c, 'repeat');
  weaves.set(k, p);
  return p;
}

export default { people, palette, poses, drawPerson };
