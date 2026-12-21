// korea.js: Harabeoji Min-ho, Jun, Seo-yeon and Do-hyun, drawn as hanji paper layers in a minhwa spirit.
// Style: every body part is a piece of soft pastel mulberry paper with a hand-torn deckled white edge,
// stacked in layers that cast soft shadows (the layers drift a little: paper parallax), fibre texture
// over everything, and faces brushed in ink like a folk painting.
//
// export people, palette, drawPerson(ctx, who, {x, y, scale, t, talk, pose, facing})
import { buildFigure, defineFamily, walkItems, trace, faceGeom, vecPattern, smoothPts, hash, TAU } from './rig-b.js';

export const palette = {
  hanji: '#f4ecd8', ink: '#3a302b', skin: '#f2cfb3', rose: '#e8a0a8', coral: '#e57f6e', celadon: '#a9cdb9',
  sky: '#a9c1de', lavender: '#c3b6dc', yellow: '#f5d46e', spot: '#b07a3a', slate: '#8d9db6', pine: '#6f9a83',
  night: '#4b5878', dawn: '#f6c9a8',
};

export const people = defineFamily({
  minho: {
    name: 'Harabeoji Min-ho', age: 78, h: 410, stoop: 0.28,
    skin: '#e8c09f', cheek: 'rgba(225,140,130,0.35)', brow: '#b9b4ae',
    hair: { style: 'short', color: '#d3d0cc' },
    top: { kind: 'cardigan', color: '#8d9db6', under: '#ebb3b8', underPat: 'plaid', underPc: ['#c97a86', '#f4ecd8'], button: '#5d6b85' },
    bottom: { kind: 'pants', color: '#6f6a78' },
    shoes: '#4a3d36',
  },
  jun: {
    name: 'Jun', age: 10, kid: true, h: 272,
    skin: '#f0c8a6', cheek: 'rgba(235,130,120,0.4)',
    hair: { style: 'messy', color: '#3b2c26' },
    top: { kind: 'hoodie', color: '#e57f6e' },
    bottom: { kind: 'pants', color: '#5f7398' },
    shoes: '#f4ecd8',
  },
  seoyeon: {
    name: 'Seo-yeon', age: 6, kid: true, h: 212,
    skin: '#f4d0b2', cheek: 'rgba(240,120,130,0.55)',
    hair: { style: 'pigtail', color: '#3b2c26' },
    hat: { kind: 'giraffe', color: '#f5d46e', c2: '#b07a3a', c3: '#fbe9a8' },
    top: { kind: 'sweater', color: '#fae4a0', pat: 'dots', pc: ['#f2a65a'], pp: 9 },
    bottom: { kind: 'pants', color: '#fae4a0', pat: 'dots', pc: ['#f2a65a'], pp: 9 },
    shoes: '#e8a0a8',
  },
  dohyun: {
    name: 'Do-hyun', age: 10, kid: true, h: 278,
    skin: '#f3d2b6', cheek: 'rgba(235,140,130,0.3)',
    hair: { style: 'neat', color: '#1f1a18' },
    hat: { kind: 'goggles', color: '#33333f', c2: '#b9a4e6' },
    top: { kind: 'puffer', color: '#fbfbf7', pc: ['#c9d3dc'], collar: '#a9cdb9' },
    bottom: { kind: 'pants', color: '#7a86a8' },
    shoes: '#ffffff',
  },
});

let O = null, Oc = null, fibre = null;
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// Mulberry-paper fibres: faint long strands, light and dark, deterministic.
function fibreTile() {
  if (fibre) return fibre;
  const c = canvas(160, 160), g = c.getContext('2d');
  for (let i = 0; i < 260; i++) {
    const x = hash(i * 1.7) * 160, y = hash(i * 2.3 + 5) * 160, a = hash(i * 3.1) * TAU, l = 6 + hash(i * 4.9) * 22;
    g.strokeStyle = hash(i * 7.7) > 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(120,90,60,0.12)';
    g.lineWidth = 0.6 + hash(i * 5.3) * 0.8;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.6) * l * 0.5, y + Math.sin(a + 0.6) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  for (let i = 0; i < 900; i++) { g.fillStyle = hash(i * 9.1) > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(90,70,50,0.07)'; g.fillRect(hash(i * 1.3 + 2) * 160, hash(i * 2.9 + 1) * 160, 1.5, 1.5); }
  fibre = c; return c;
}

// Torn paper edge: flatten the shape, then nudge each point a little (seeded by index, so it is stable).
function tornPath(g, it, seed) {
  let pts;
  if (it.k === 'poly') pts = it.sharp ? densify(it.pts, 6) : smoothPts(it.pts, 5);
  else if (it.k === 'ell') { pts = []; const n = 26; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, c = Math.cos(it.rot || 0), s = Math.sin(it.rot || 0); const ex = Math.cos(a) * it.rx, ey = Math.sin(a) * it.ry; pts.push([it.x + ex * c - ey * s, it.y + ex * s + ey * c]); } }
  else { trace(g, it); return; }
  const amp = Math.min(1.6, Math.max(0.5, (it.rx || 20) * 0.08));
  g.beginPath();
  pts.forEach((p, i) => { const j = (hash(seed + i * 3.3) - 0.5) * amp * 2; const q = [p[0] + j, p[1] + (hash(seed + i * 5.1) - 0.5) * amp * 2]; i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); });
  g.closePath();
}
function densify(pts, step) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let k = 0; k < n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  return out;
}

function makePainter(state) {
  return {
    shape(g, it, i) {
      if (it.part === 'seam') { g.strokeStyle = it.fill; g.globalAlpha = 0.6; g.lineWidth = it.w; g.lineCap = 'round'; g.beginPath(); g.moveTo(it.pts[0][0], it.pts[0][1]); for (const p of it.pts.slice(1)) g.lineTo(p[0], p[1]); g.stroke(); g.globalAlpha = 1; return; }
      if (it.part === 'glare') { g.fillStyle = it.fill; trace(g, it); g.fill(); return; }
      const seed = state.seed + i * 17.3;
      const depth = state.n ? i / state.n : 0.5;
      const off = 1.2 + depth * 2.2;
      // soft layered shadow (two passes, no blur filter)
      g.save();
      g.translate(state.lx * off, off * 1.25);
      g.fillStyle = 'rgba(70,50,35,0.10)'; tornPath(g, it, seed); g.fill();
      g.translate(state.lx * off * 0.6, off * 0.7); g.fillStyle = 'rgba(70,50,35,0.07)'; tornPath(g, it, seed); g.fill();
      g.restore();
      // deckled white paper edge, then the dyed paper
      tornPath(g, it, seed);
      g.lineWidth = 2.4; g.lineJoin = 'round'; g.strokeStyle = 'rgba(253,249,238,0.92)'; g.stroke();
      g.fillStyle = it.fill; g.fill();
      if (it.pat) vecPattern(g, it, seed);
    },
    face(g, f) { inkFace(g, f); },
  };
}

// Faces brushed in ink: tapered strokes, round friendly eyes, a minhwa blush.
function inkFace(g, f) {
  const G = faceGeom(f), r = f.r, ink = '#3a302b';
  g.save();
  if (f.cheek) { g.fillStyle = f.cheek; for (const c of G.cheeks) { g.beginPath(); g.ellipse(c[0], c[1], r * 0.17, r * 0.12, 0, 0, TAU); g.fill(); } }
  g.strokeStyle = ink; g.fillStyle = ink; g.lineCap = 'round';
  for (const e of G.eyes) {
    const ex = e[0] + G.look[0], ey = e[1] + G.look[1];
    if (G.happyEyes) { g.lineWidth = r * 0.06; g.beginPath(); g.arc(e[0], e[1] + G.er * 0.4, G.er * 0.95, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
    else if (f.blink > 0.4 || G.softEyes || f.elder) {
      // elders' smiling crescent eyes (like the cast sheet), and everyone's blink
      g.lineWidth = r * 0.055; g.beginPath();
      if (f.elder && f.blink <= 0.4 && !G.softEyes) g.arc(e[0], e[1] - G.er * 0.2, G.er * 0.9, Math.PI * 0.15, Math.PI * 0.85);
      else g.arc(e[0], e[1] - G.er * 0.5, G.er * 0.95, Math.PI * 0.2, Math.PI * 0.8);
      g.stroke();
    } else {
      g.beginPath(); g.ellipse(ex, ey, G.er * 0.85, G.er, 0, 0, TAU); g.fill();
      g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(ex + G.er * 0.3, ey - G.er * 0.35, G.er * 0.3, 0, TAU); g.fill(); g.fillStyle = ink;
    }
  }
  // brows: soft single strokes
  g.strokeStyle = f.brow; g.lineWidth = r * (f.kid ? 0.05 : 0.07);
  for (const [i, e] of G.eyes.entries()) {
    const by = e[1] - G.er * (f.expr === 'wonder' ? 2.4 : 1.9), s = i ? 1 : -1;
    const tilt = f.expr === 'sad' ? -s * r * 0.08 : f.expr === 'sing' ? -r * 0.03 : 0;
    g.beginPath(); g.moveTo(e[0] - G.er * 1.0, by + tilt); g.quadraticCurveTo(e[0], by - r * 0.06, e[0] + G.er * 1.0, by - tilt); g.stroke();
  }
  g.strokeStyle = ink;
  if (!f.kid) { g.lineWidth = r * 0.035; g.beginPath(); g.moveTo(G.nose[0] - r * 0.02, G.nose[1] - r * 0.12); g.quadraticCurveTo(G.nose[0] + r * 0.07, G.nose[1], G.nose[0] - r * 0.04, G.nose[1] + r * 0.02); g.stroke(); }
  const [mx, my] = G.mouth;
  if (f.talk > 0.02) {
    const mh = r * (0.06 + 0.2 * f.talk), mw = G.mw * (0.6 + 0.3 * f.talk);
    g.fillStyle = '#8c3a3a'; g.beginPath(); g.ellipse(mx, my + mh * 0.3, mw / 2, mh / 2, 0, 0, TAU); g.fill();
    g.fillStyle = '#e08b8b'; g.beginPath(); g.ellipse(mx, my + mh * 0.55, mw * 0.28, mh * 0.2, 0, 0, TAU); g.fill();
  } else {
    g.lineWidth = r * 0.05; g.beginPath();
    if (f.expr === 'sad') g.arc(mx, my + r * 0.14, G.mw * 0.45, Math.PI * 1.2, Math.PI * 1.8);
    else { const k = G.happyEyes || f.expr === 'sing' ? 0.6 : 0.45; g.arc(mx, my - r * 0.1, G.mw * k, Math.PI * 0.2, Math.PI * 0.8); }
    g.stroke();
  }
  g.restore();
}

export function drawPerson(ctx, who, o = {}) {
  const spec = people[who]; if (!spec) return;
  const x = o.x || 0, y = o.y || 0, scale = o.scale || 1, facing = o.facing === -1 ? -1 : 1, t = o.t || 0;
  const fig = buildFigure(spec, { t, talk: o.talk || 0, pose: o.pose, expr: o.expr });
  const bb = fig.bbox, pad = 10;
  const x0 = (facing > 0 ? bb.x0 : -bb.x1) - pad, y0 = bb.y0 - pad;
  const w = Math.ceil((bb.x1 - bb.x0 + pad * 2) * scale), h = Math.ceil((bb.y1 - bb.y0 + pad * 2) * scale);
  if (!O) { O = canvas(w, h); Oc = O.getContext('2d'); }
  if (O.width < w || O.height < h) { O.width = Math.max(O.width, w); O.height = Math.max(O.height, h); }
  Oc.setTransform(1, 0, 0, 1, 0, 0); Oc.clearRect(0, 0, O.width, O.height);
  Oc.setTransform(scale * facing, 0, 0, scale, -x0 * scale, -y0 * scale);
  let n = 0; const count = its => its.forEach(it => (it.k === 'group' ? count(it.items) : it.k !== 'face' && n++)); count(fig.items);
  // light drifts slowly: the layers' shadows slide, which reads as paper parallax
  const state = { seed: spec.seed * 31, n, lx: facing * (0.6 + 0.35 * Math.sin(t * 0.4 + spec.seed)) };
  walkItems(Oc, fig.items, makePainter(state));
  Oc.setTransform(1, 0, 0, 1, 0, 0);
  Oc.globalCompositeOperation = 'source-atop';
  Oc.fillStyle = Oc.createPattern(fibreTile(), 'repeat'); Oc.fillRect(0, 0, w, h);
  Oc.globalCompositeOperation = 'source-over';
  ctx.drawImage(O, 0, 0, w, h, x + x0 * scale, y + y0 * scale, w, h);
}
