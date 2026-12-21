// france.js: Léa, Théo and Madame Odette, painted in impressionist brush dabs.
// Style: the figure is first laid in flat (a soft underpainting), then re-painted as hundreds of short
// rotated dabs that sample its colours and break them into warm lamplight and cool night-blue touches.
// The dabs live on a fixed grid in the person's own space and shimmer gently, so the whole figure is
// always faintly moving. Faces are painted last with small deliberate dabs so they stay readable.
//
// export people, palette, drawPerson(ctx, who, {x, y, scale, t, talk, pose, facing})
import { buildFigure, defineFamily, walkItems, trace, faceGeom, vecPattern, hash, toRGB, TAU } from './rig-b.js';

export const palette = {
  night: '#1d2b4f', blue: '#3d5a80', dusk: '#5b6fa8', lamp: '#f2c14e', lampSoft: '#f7d98b', lilac: '#b8a1dc',
  cream: '#f1ead9', plum: '#7b3f61', rust: '#b5523b', zinc: '#8e9aae', golden: '#e0b25e', sandy: '#c99b5a',
  silver: '#dcd8d3', sacre: '#f4f0e6',
};

export const people = defineFamily({
  lea: {
    name: 'Léa', age: 9, kid: true, h: 260,
    skin: '#f1cfae', cheek: '#ee9b8e',
    hair: { style: 'long', color: '#e0b25e' },
    top: { kind: 'sweater', color: '#b8a1dc' },
    bottom: { kind: 'skirt', color: '#3d5a80' },
    legs: '#2c3a5e', shoes: '#7b3f61',
  },
  theo: {
    name: 'Théo', age: 6, kid: true, h: 212,
    skin: '#f3d3b3', cheek: '#ef9a8a',
    hair: { style: 'messy', color: '#c99b5a' },
    top: { kind: 'sweater', color: '#f4f0e6', pat: 'stripes', pc: ['#f4f0e6', '#22336e'], pp: 11, sleevePat: 'stripes' },
    bottom: { kind: 'pants', color: '#b5523b' },
    shoes: '#2b2b3a',
  },
  odette: {
    name: 'Madame Odette', age: 84, h: 390, stoop: 0.32, hipsK: 0.72,
    skin: '#ecc8ad', cheek: '#dd8f8c', brow: '#b9b2ab', lip: '#b0475a',
    hair: { style: 'bun', color: '#e6e3df' },
    top: { kind: 'dress', color: '#7b3f61' },
    bottom: { kind: 'long', color: '#7b3f61' },
    shawl: '#5b6fa8', pearls: true, glasses: '#c9a45a',
    legs: '#c9b4a8', shoes: '#2a1f2a',
  },
});

const RES = 0.5;          // underpainting pixels per local unit
const SP = 5.2;           // dab grid spacing (local units)
const WARM = toRGB('#f5c76a'), COOL = toRGB('#4a6fa5');
let F = null, Fc = null;
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

const flat = {
  shape(g, it) { if (it.part === 'glare') return; g.fillStyle = it.fill; trace(g, it); g.fill(); if (it.pat) vecPattern(g, it, 3); },
  face() {},
};

export function drawPerson(ctx, who, o = {}) {
  const spec = people[who]; if (!spec) return;
  const x = o.x || 0, y = o.y || 0, scale = o.scale || 1, facing = o.facing === -1 ? -1 : 1, t = o.t || 0;
  const fig = buildFigure(spec, { t, talk: o.talk || 0, pose: o.pose, expr: o.expr });
  const bb = fig.bbox;
  const w = Math.ceil((bb.x1 - bb.x0) * RES) + 2, h = Math.ceil((bb.y1 - bb.y0) * RES) + 2;
  if (!F) { F = canvas(w, h); Fc = F.getContext('2d', { willReadFrequently: true }); }
  if (F.width < w || F.height < h) { F.width = Math.max(F.width, w); F.height = Math.max(F.height, h); }
  Fc.setTransform(1, 0, 0, 1, 0, 0); Fc.clearRect(0, 0, F.width, F.height);
  Fc.setTransform(RES, 0, 0, RES, -bb.x0 * RES + 1, -bb.y0 * RES + 1);
  walkItems(Fc, fig.items, flat);
  const data = Fc.getImageData(0, 0, w, h).data;

  ctx.save();
  ctx.translate(x, y); ctx.scale(scale * facing, scale);
  // underpainting, a little soft, so the gaps between dabs never show through
  ctx.globalAlpha = 0.9;
  ctx.drawImage(F, 0, 0, w, h, bb.x0 - 1 / RES, bb.y0 - 1 / RES, w / RES, h / RES);
  ctx.globalAlpha = 1;

  // the dabs
  const seed = spec.seed;
  const i0 = Math.floor(bb.x0 / SP), i1 = Math.ceil(bb.x1 / SP), j0 = Math.floor(bb.y0 / SP), j1 = Math.ceil(bb.y1 / SP);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const hs = hash(i * 12.9898 + j * 78.233 + seed);
    const hs2 = hash(i * 39.34 + j * 11.13 + seed * 2);
    const dx = (hs - 0.5) * SP * 0.9 + Math.sin(t * 1.3 + hs * 20) * 0.45;
    const dy = (hs2 - 0.5) * SP * 0.9 + Math.cos(t * 1.1 + hs2 * 20) * 0.45;
    const lx = i * SP + dx, ly = j * SP + dy;
    const px = Math.floor((lx - bb.x0) * RES + 1), py = Math.floor((ly - bb.y0) * RES + 1);
    if (px < 0 || py < 0 || px >= w || py >= h) continue;
    const k = (py * w + px) * 4, a = data[k + 3];
    if (a < 60 || (a < 200 && hs > a / 255)) continue;
    let r = data[k], gg = data[k + 1], b = data[k + 2];
    // broken colour: a touch of lamplight or of night blue, and a little value jitter
    const m = hash(hs * 91 + hs2) ;
    const tgt = m > 0.55 ? WARM : COOL, mk = m > 0.55 ? 0.16 * (m - 0.55) / 0.45 + 0.04 : 0.12 * (0.55 - m) / 0.55 + 0.03;
    const v = 1 + (hs2 - 0.5) * 0.16;
    r = Math.min(255, (r + (tgt[0] - r) * mk) * v); gg = Math.min(255, (gg + (tgt[1] - gg) * mk) * v); b = Math.min(255, (b + (tgt[2] - b) * mk) * v);
    ctx.fillStyle = `rgb(${r | 0},${gg | 0},${b | 0})`;
    const ang = -0.7 + (hs - 0.5) * 0.9 + Math.sin(t * 0.7 + hs * 9) * 0.06;
    ctx.beginPath();
    ctx.ellipse(lx, ly, SP * (0.75 + hs2 * 0.35), SP * (0.36 + hs * 0.12), ang, 0, TAU);
    ctx.fill();
  }

  // faces, painted last with deliberate little dabs
  const hd = fig.head;
  ctx.translate(hd.x, hd.y); ctx.rotate(hd.rot);
  paintFace(ctx, fig.face, t);
  ctx.restore();
}

function dab(g, x, y, rx, ry, a, c) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), a, 0, TAU); g.fill(); }

function paintFace(g, f, t) {
  const G = faceGeom(f), r = f.r, ink = '#2a2440';
  if (f.cheek) for (const c of G.cheeks) { g.globalAlpha = 0.55; dab(g, c[0], c[1], r * 0.14, r * 0.09, -0.4, f.cheek); dab(g, c[0] + r * 0.05, c[1] + r * 0.03, r * 0.09, r * 0.06, 0.3, f.cheek); }
  g.globalAlpha = 1;
  for (const e of G.eyes) {
    const ex = e[0] + G.look[0], ey = e[1] + G.look[1];
    if (G.happyEyes || G.softEyes || f.blink > 0.4) {
      g.strokeStyle = ink; g.lineCap = 'round'; g.lineWidth = r * 0.07; g.beginPath();
      if (G.happyEyes) g.arc(e[0], e[1] + G.er * 0.4, G.er * 0.9, Math.PI * 1.15, Math.PI * 1.85);
      else g.arc(e[0], e[1] - G.er * 0.4, G.er * 0.9, Math.PI * 0.2, Math.PI * 0.8);
      g.stroke();
    } else {
      dab(g, ex, ey, G.er * 0.82, G.er, 0.1, ink);
      dab(g, ex + G.er * 0.15, ey + G.er * 0.15, G.er * 0.45, G.er * 0.5, 0, '#4f6ea8');
      dab(g, ex + G.er * 0.3, ey - G.er * 0.4, G.er * 0.28, G.er * 0.24, 0, '#fffbe8');
    }
    const by = e[1] - G.er * (f.expr === 'wonder' ? 2.4 : 1.9), s = e === G.eyes[0] ? -1 : 1;
    const tilt = f.expr === 'sad' ? s * -0.35 : 0;
    dab(g, e[0], by, G.er * 1.1, r * 0.035, tilt, f.brow);
  }
  if (!f.kid) dab(g, G.nose[0], G.nose[1], r * 0.06, r * 0.035, 0, 'rgba(150,80,60,0.55)');
  else dab(g, G.nose[0], G.nose[1], r * 0.04, r * 0.025, 0, 'rgba(200,110,90,0.5)');
  const [mx, my] = G.mouth;
  if (f.talk > 0.02) {
    const mh = r * (0.06 + 0.2 * f.talk), mw = G.mw * (0.6 + 0.3 * f.talk);
    dab(g, mx, my + mh * 0.3, mw / 2, mh / 2, 0, '#6e2232');
    dab(g, mx, my + mh * 0.55, mw * 0.27, mh * 0.2, 0, '#d9727a');
  } else {
    g.strokeStyle = f.lip || '#9c3d48'; g.lineCap = 'round'; g.lineWidth = r * 0.06; g.beginPath();
    if (f.expr === 'sad') g.arc(mx, my + r * 0.14, G.mw * 0.45, Math.PI * 1.2, Math.PI * 1.8);
    else g.arc(mx, my - r * 0.1, G.mw * (G.happyEyes || f.expr === 'sing' ? 0.6 : 0.45), Math.PI * 0.2, Math.PI * 0.8);
    g.stroke();
  }
  if (f.glasses) {
    g.strokeStyle = f.glasses; g.lineWidth = r * 0.04;
    for (const e of G.eyes) { g.beginPath(); g.arc(e[0], e[1], G.er * 2.0, 0, TAU); g.stroke(); }
    g.beginPath(); g.moveTo(G.eyes[0][0] + G.er * 2, G.eyes[0][1]); g.lineTo(G.eyes[1][0] - G.er * 2, G.eyes[1][1]); g.stroke();
    g.beginPath(); g.moveTo(G.eyes[0][0] - G.er * 2, G.eyes[0][1]); g.lineTo(-r * 0.85, G.eyes[0][1] - r * 0.05); g.stroke();
  }
}
