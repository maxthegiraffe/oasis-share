// israel.js: Saba Avi, Tamar, Eitan, Ima and Abba, as Jewish papercut figures.
// Style: each body part is a sheet of coloured paper cut with a knife, backed by candle-gold paper that shows
// as a fine gold edge, lifted off the deep-blue ground by a soft shadow. Clothes are cut through with
// symmetric lace motifs (Stars of David, diamonds, teardrop leaves, scalloped hems); the holes show the deep
// blue behind. Eyes and mouths are cut-outs too; hair has strand cuts.
//
// export people, palette, drawPerson(ctx, who, {x, y, scale, t, talk, pose, facing})
import { buildFigure, defineFamily, walkItems, trace, faceGeom, vecPattern, bboxOf, TAU } from './rig-b.js';

export const palette = {
  ground: '#13214d', deep: '#0d1838', gold: '#e8b44a', candle: '#ffd77a', paper: '#f6ecd4', white: '#fbf7ee',
  sky: '#7fb0dc', slate: '#8b93a3', rose: '#d9798a', teal: '#2f8f8a', wine: '#9b2d48', charcoal: '#3b3f4c',
  stone: '#d8c7a0',
};

const HOLE = palette.ground;

export const people = defineFamily({
  avi: {
    name: 'Saba Avi', age: 77, h: 415, stoop: 0.2,
    skin: '#dba57d', cheek: '#e0907f', brow: '#efebe4',
    hair: { style: 'short', color: '#d6d1c9' }, beard: '#efebe4', beardLen: 1.05,
    hat: { kind: 'kippah', color: '#4a6fb5', c2: '#f6ecd4' },
    top: { kind: 'cardigan', color: '#8b93a3', under: '#7fb0dc', underPat: 'plaid', underPc: ['#3f63a8', '#fbf7ee'], lace: 'stars', button: '#e8b44a' },
    bottom: { kind: 'pants', color: '#4a4f5e' },
    shoes: '#2e2a28',
  },
  tamar: {
    name: 'Tamar', age: 9, kid: true, h: 255,
    skin: '#e6b48f', cheek: '#e58a8a',
    hair: { style: 'long', color: '#3a2418' },
    top: { kind: 'dress', color: '#d9798a', lace: 'diamonds', collar: '#fbf7ee' },
    bottom: { kind: 'skirt', color: '#d9798a', lace: 'hem' },
    legs: '#e6b48f', shoes: '#9b2d48',
  },
  eitan: {
    name: 'Eitan', age: 7, kid: true, h: 234,
    skin: '#e3ad86', cheek: '#e58a8a',
    hair: { style: 'curly', color: '#2a1c16' },
    hat: { kind: 'kippah', color: '#2f5fae', c2: '#cfe0f3' },
    top: { kind: 'sweater', color: '#7fb0dc', collar: '#fbf7ee', lace: 'dots' },
    bottom: { kind: 'pants', color: '#3b3f4c' },
    shoes: '#1e1e24',
  },
  ima: {
    name: 'Ima', age: 40, h: 404, hipsK: 0.74,
    skin: '#e2ad88', cheek: '#e0907f', brow: '#3a2418', lip: '#a83a52',
    hair: { style: 'none', color: '#3a2418' },
    hat: { kind: 'tichel', color: '#2f8f8a', c2: '#e8b44a' },
    top: { kind: 'dress', color: '#9b2d48', lace: 'leaf' },
    bottom: { kind: 'long', color: '#9b2d48', lace: 'hem' },
    legs: '#e2ad88', shoes: '#2b1a20',
  },
  abba: {
    name: 'Abba', age: 44, h: 442, broad: 1.12,
    skin: '#d9a27a', brow: '#2a1c16',
    hair: { style: 'short', color: '#2a1c16' }, beard: '#2a1c16', beardLen: 0.72,
    hat: { kind: 'kippah', color: '#26262e' },
    top: { kind: 'shirt', color: '#fbf7ee', collar: '#fbf7ee', lace: 'placket' },
    bottom: { kind: 'pants', color: '#3b3f4c' },
    shoes: '#1e1e24',
  },
});

const LACE_PARTS = new Set(['torso', 'skirt', 'poncho', 'shawl', 'scarf', 'kippah']);

function star(g, x, y, s) {
  for (const rot of [0, Math.PI]) { g.beginPath(); for (let k = 0; k < 3; k++) { const a = rot - Math.PI / 2 + (k * TAU) / 3; k ? g.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s) : g.moveTo(x + Math.cos(a) * s, y + Math.sin(a) * s); } g.closePath(); g.fill(); }
}
function diamond(g, x, y, w, h) { g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + w, y); g.lineTo(x, y + h); g.lineTo(x - w, y); g.closePath(); g.fill(); }
function leaf(g, x, y, s, a) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(s * 0.6, 0, 0, s); g.quadraticCurveTo(-s * 0.6, 0, 0, -s); g.fill(); g.restore(); }

// Symmetric cut-outs, mirrored about the shape's centre line.
function lace(g, it, kind) {
  const b = bboxOf(it), cx = (b.x0 + b.x1) / 2, w = b.x1 - b.x0, h = b.y1 - b.y0;
  g.save(); trace(g, it); g.clip(); g.fillStyle = HOLE;
  if (kind === 'stars') {
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) star(g, cx + sx * w * 0.3, b.y0 + h * (0.4 + i * 0.2), Math.min(w, h) * 0.06);
  } else if (kind === 'diamonds') {
    for (let i = 0; i < 4; i++) diamond(g, cx, b.y0 + h * (0.3 + i * 0.16), w * 0.05, h * 0.05);
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) g.beginPath(), g.arc(cx + sx * w * 0.2, b.y0 + h * (0.38 + i * 0.16), w * 0.025, 0, TAU), g.fill();
  } else if (kind === 'leaf') {
    for (let i = 0; i < 3; i++) { const yy = b.y0 + h * (0.35 + i * 0.2); leaf(g, cx - w * 0.12, yy, h * 0.06, -0.6); leaf(g, cx + w * 0.12, yy, h * 0.06, 0.6); diamond(g, cx, yy, w * 0.03, h * 0.03); }
  } else if (kind === 'dots') {
    for (let i = 0; i < 3; i++) g.beginPath(), g.arc(cx, b.y0 + h * (0.4 + i * 0.17), w * 0.035, 0, TAU), g.fill();
  } else if (kind === 'placket') {
    for (let i = 0; i < 4; i++) diamond(g, cx, b.y0 + h * (0.32 + i * 0.15), w * 0.03, h * 0.03);
  } else if (kind === 'hem') {
    const n = Math.max(5, Math.round(w / 14)), s = w / n;
    for (let i = 0; i <= n; i++) { const xx = b.x0 + i * s; g.beginPath(); g.arc(xx, b.y1 + s * 0.15, s * 0.5, 0, TAU); g.fill(); g.beginPath(); g.arc(xx + s / 2, b.y1 - s * 0.85, s * 0.14, 0, TAU); g.fill(); }
    for (let i = 0; i < n; i++) diamond(g, b.x0 + (i + 0.5) * s, b.y1 - s * 1.5, s * 0.16, s * 0.24);
  }
  g.restore();
}

// Strand cuts in hair and beards: thin curved slits.
function strands(g, it) {
  const b = bboxOf(it), w = b.x1 - b.x0, h = b.y1 - b.y0;
  g.save(); trace(g, it); g.clip(); g.strokeStyle = HOLE; g.lineWidth = Math.max(0.8, w * 0.018); g.lineCap = 'round';
  const n = 5;
  for (let i = 1; i < n; i++) { const xx = b.x0 + (w * i) / n; g.beginPath(); g.moveTo(xx, b.y0 + h * 0.2); g.quadraticCurveTo(xx + w * 0.06, b.y0 + h * 0.5, xx - w * 0.02, b.y0 + h * 0.85); g.stroke(); }
  g.restore();
}

const painter = {
  shape(g, it) {
    if (it.part === 'seam') { g.strokeStyle = HOLE; g.lineWidth = it.w * 0.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(it.pts[0][0], it.pts[0][1]); for (const p of it.pts.slice(1)) g.lineTo(p[0], p[1]); g.stroke(); return; }
    // shadow lifting the paper off the ground
    g.save(); g.translate(2.2, 3.2); g.fillStyle = 'rgba(4,8,24,0.38)'; trace(g, it); g.fill(); g.restore();
    trace(g, it);
    g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = palette.gold; g.stroke();
    g.fillStyle = it.fill; g.fill();
    if (it.pat) vecPattern(g, it, 5);
    if (it.lace && LACE_PARTS.has(it.part)) lace(g, it, it.lace);
    if (it.part === 'hair' && it.k === 'poly') strands(g, it);
    if (it.part === 'beard') strands(g, it);
  },
  face(g, f) { cutFace(g, f); },
};

// Faces: cut-out eyes with a candle glint, slit brows, a cut smile; rosy paper cheeks.
function cutFace(g, f) {
  const G = faceGeom(f), r = f.r;
  g.save();
  if (f.cheek) { g.fillStyle = f.cheek; g.globalAlpha = 0.75; for (const c of G.cheeks) { g.beginPath(); g.arc(c[0], c[1], r * 0.12, 0, TAU); g.fill(); } g.globalAlpha = 1; }
  g.fillStyle = HOLE; g.strokeStyle = HOLE; g.lineCap = 'round';
  for (const e of G.eyes) {
    const ex = e[0] + G.look[0], ey = e[1] + G.look[1];
    if (G.happyEyes || G.softEyes || f.blink > 0.4) {
      g.lineWidth = r * 0.075; g.beginPath();
      if (G.happyEyes) g.arc(e[0], e[1] + G.er * 0.4, G.er * 0.9, Math.PI * 1.15, Math.PI * 1.85);
      else g.arc(e[0], e[1] - G.er * 0.4, G.er * 0.9, Math.PI * 0.2, Math.PI * 0.8);
      g.stroke();
    } else {
      g.beginPath(); g.ellipse(ex, ey, G.er * 0.85, G.er, 0, 0, TAU); g.fill();
      g.fillStyle = palette.candle; g.beginPath(); g.arc(ex + G.er * 0.3, ey - G.er * 0.35, G.er * 0.28, 0, TAU); g.fill(); g.fillStyle = HOLE;
    }
    const s = e === G.eyes[0] ? -1 : 1, by = e[1] - G.er * (f.expr === 'wonder' ? 2.4 : 1.9);
    const tilt = f.expr === 'sad' ? -s * r * 0.08 : 0;
    g.strokeStyle = f.brow === '#efebe4' ? '#9aa0ad' : HOLE; g.lineWidth = r * 0.06;
    g.beginPath(); g.moveTo(e[0] - G.er, by + tilt); g.quadraticCurveTo(e[0], by - r * 0.05, e[0] + G.er, by - tilt); g.stroke();
    g.strokeStyle = HOLE;
  }
  if (!f.kid) { g.lineWidth = r * 0.04; g.beginPath(); g.moveTo(G.nose[0], G.nose[1] - r * 0.12); g.quadraticCurveTo(G.nose[0] + r * 0.08, G.nose[1], G.nose[0] - r * 0.03, G.nose[1] + r * 0.02); g.stroke(); }
  const [mx, my] = G.mouth;
  if (f.talk > 0.02) {
    const mh = r * (0.06 + 0.2 * f.talk), mw = G.mw * (0.6 + 0.3 * f.talk);
    g.beginPath(); g.ellipse(mx, my + mh * 0.3, mw / 2, mh / 2, 0, 0, TAU); g.fill();
    g.fillStyle = '#c2566b'; g.beginPath(); g.ellipse(mx, my + mh * 0.6, mw * 0.25, mh * 0.18, 0, 0, TAU); g.fill();
  } else {
    g.strokeStyle = f.lip || HOLE; g.lineWidth = r * 0.06; g.beginPath();
    if (f.expr === 'sad') g.arc(mx, my + r * 0.14, G.mw * 0.45, Math.PI * 1.2, Math.PI * 1.8);
    else g.arc(mx, my - r * 0.1, G.mw * (G.happyEyes || f.expr === 'sing' ? 0.6 : 0.45), Math.PI * 0.2, Math.PI * 0.8);
    g.stroke();
  }
  if (f.must) {
    g.fillStyle = f.must; g.strokeStyle = palette.gold; g.lineWidth = 1.2;
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(mx + s * r * 0.14, my - r * 0.1, r * 0.17, r * 0.07, s * 0.25, 0, TAU); g.fill(); g.stroke(); }
  }
  g.restore();
}

export function drawPerson(ctx, who, o = {}) {
  const spec = people[who]; if (!spec) return;
  const x = o.x || 0, y = o.y || 0, scale = o.scale || 1, facing = o.facing === -1 ? -1 : 1, t = o.t || 0;
  const fig = buildFigure(spec, { t, talk: o.talk || 0, pose: o.pose, expr: o.expr });
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale * facing, scale);
  walkItems(ctx, fig.items, painter);
  ctx.restore();
}
