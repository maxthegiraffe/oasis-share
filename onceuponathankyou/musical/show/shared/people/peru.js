// peru.js: Abuela Rosa, Killa and Inti, drawn as Andean weaving.
// Style: every figure is rasterised onto a coarse woven grid (one cell = one stitch), each cell snapped to
// the family's yarn colours, outlined in dark wool, then upscaled crisp with a knitted-stitch texture.
// Clothes carry tocapu, zigzag and band patterns laid on the same grid.
//
// export people, palette, drawPerson(ctx, who, {x, y, scale, t, talk, pose, facing})
import { buildFigure, defineFamily, walkItems, trace, faceGeom, toRGB } from './rig-b.js';

export const palette = {
  red: '#c0392b', orange: '#e67e22', magenta: '#b0306a', gold: '#f2b53a', green: '#1f6b3a',
  cream: '#f3e3c3', blue: '#2f6db3', sky: '#5b9be0', plum: '#8a3d82', earth: '#7a4a2a',
  night: '#2a1f3d', wool: '#2b1410', skin: '#a8683f', hair: '#22150f', grey: '#d6d0c8',
  adobe: '#9c5a35', sky_day: '#8fc3e8',
};

export const people = defineFamily({
  rosa: {
    name: 'Abuela Rosa', age: 70, h: 392, stoop: 0.22, broad: 1.08, hipsK: 0.78,
    skin: '#9a6040', cheek: '#c4604f', brow: '#bdb6ae',
    hair: { style: 'bun', color: '#d9d3cb', curly: true },
    top: { kind: 'cardigan', color: '#8a3d82', under: '#f3e3c3', pat: 'zigzag', pc: ['#f2b53a'], pp: 20, button: '#f2b53a' },
    bottom: { kind: 'long', color: '#1f6b3a', pat: 'stripes', pc: ['#1f6b3a', '#c0392b', '#1f6b3a', '#f2b53a'], pp: 12 },
    legs: '#9a6040', shoes: '#3b2416',
  },
  killa: {
    name: 'Killa', age: 8, kid: true, h: 250,
    skin: '#ad6c3d', cheek: '#d0645a',
    hair: { style: 'braids', color: '#22150f' },
    hat: { kind: 'chullo', color: '#c0392b', c2: '#f3e3c3', c3: '#f2b53a' },
    top: { kind: 'poncho', color: '#b0306a', under: '#e67e22', pat: 'tocapu', pc: ['#f2b53a', '#e67e22'], pp: 16 },
    bottom: { kind: 'skirt', color: '#2a1f3d', pat: 'stripes', pc: ['#2a1f3d', '#2a1f3d', '#f2b53a'], pp: 8 },
    legs: '#ad6c3d', shoes: '#5a3a22',
  },
  inti: {
    name: 'Inti', age: 5, kid: true, h: 200,
    skin: '#b07240', cheek: '#d0645a',
    hair: { style: 'short', color: '#22150f' },
    hat: { kind: 'chullo', color: '#2f6db3', c2: '#f3e3c3', c3: '#5b9be0' },
    top: { kind: 'sweater', color: '#2f6db3', pat: 'stripes', pc: ['#2f6db3', '#2f6db3', '#2f6db3', '#f3e3c3'], pp: 10 },
    bottom: { kind: 'pants', color: '#7a4a2a' },
    shoes: '#3b2416',
  },
});

const CELL = 4;                 // local units per woven cell (an adult is ~105 cells tall)
const WOOL = '#2b1410';
let L = null, Lc = null, B = null, Bc = null, weave = null;
const tiles = new Map();

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// One knitted stitch per cell: a soft V with a lit left half and a shaded right half.
function weaveTile() {
  if (weave) return weave;
  const c = canvas(16, 16), g = c.getContext('2d');
  g.fillStyle = 'rgba(255,255,255,0.20)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(8, 9); g.lineTo(8, 16); g.lineTo(0, 7); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.20)'; g.beginPath(); g.moveTo(16, 0); g.lineTo(8, 9); g.lineTo(8, 16); g.lineTo(16, 7); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, 15, 16, 1); g.fillRect(7.5, 0, 1, 16);
  weave = c; return c;
}

// Pixel tiles for patterns, in cell units, so motifs sit exactly on the weave.
function tile(pat, base, pc, pp) {
  const key = pat + base + pc.join() + pp;
  if (tiles.has(key)) return tiles.get(key);
  let c;
  if (pat === 'stripes') {
    const band = Math.max(1, Math.round((pp || 8) / CELL / 1.5));
    c = canvas(1, band * pc.length); const g = c.getContext('2d');
    pc.forEach((col, i) => { g.fillStyle = col; g.fillRect(0, i * band, 1, band); });
  } else if (pat === 'tocapu') {
    c = canvas(8, 8); const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 8, 8);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const d = Math.abs(x - 3.5) + Math.abs(y - 3.5);
      if (d >= 2.5 && d <= 3.5) { g.fillStyle = pc[0]; g.fillRect(x, y, 1, 1); }
      else if (d <= 1) { g.fillStyle = pc[1] || pc[0]; g.fillRect(x, y, 1, 1); }
    }
  } else if (pat === 'zigzag') {
    c = canvas(6, 5); const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 6, 5);
    g.fillStyle = pc[0]; [[0, 3], [1, 2], [2, 1], [3, 1], [4, 2], [5, 3]].forEach(([x, y]) => g.fillRect(x, y, 1, 1));
  } else if (pat === 'dots' || pat === 'spots') {
    c = canvas(4, 4); const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 4, 4); g.fillStyle = pc[0]; g.fillRect(1, 1, 1, 1);
  } else {
    c = canvas(1, 1); const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 1, 1);
  }
  const p = Lc.createPattern(c, 'repeat');
  tiles.set(key, p); return p;
}

function collectColours(items, out) {
  for (const it of items) {
    if (it.k === 'group') collectColours(it.items, out);
    else if (it.k !== 'face') { if (it.fill && it.fill[0] === '#') out.add(it.fill); if (it.pc) it.pc.forEach(c => c && c[0] === '#' && out.add(c)); }
  }
}

const painter = {
  shape(g, it) {
    if (it.part === 'glare') return;
    g.fillStyle = it.fill; trace(g, it); g.fill();
    if (it.pat && it.pc) {
      g.save(); trace(g, it); g.clip();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = tile(it.pat, it.fill, it.pc, it.pp); g.fillRect(0, 0, L.width, L.height);
      g.restore();
    }
  },
  face() {},
};

export function drawPerson(ctx, who, o = {}) {
  const spec = people[who]; if (!spec) return;
  const x = o.x || 0, y = o.y || 0, scale = o.scale || 1, facing = o.facing === -1 ? -1 : 1;
  const fig = buildFigure(spec, { t: o.t || 0, talk: o.talk || 0, pose: o.pose, expr: o.expr });
  const bb = fig.bbox;
  const x0 = facing > 0 ? bb.x0 : -bb.x1;
  const w = Math.ceil((bb.x1 - bb.x0) / CELL) + 3, h = Math.ceil((bb.y1 - bb.y0) / CELL) + 3;
  if (!L) { L = canvas(w, h); Lc = L.getContext('2d', { willReadFrequently: true }); B = canvas(8, 8); Bc = B.getContext('2d'); }
  if (L.width < w || L.height < h) { L.width = Math.max(L.width, w); L.height = Math.max(L.height, h); }
  Lc.setTransform(1, 0, 0, 1, 0, 0); Lc.clearRect(0, 0, L.width, L.height);
  const ox = -x0 / CELL + 1, oy = -bb.y0 / CELL + 1;
  Lc.setTransform(facing / CELL, 0, 0, 1 / CELL, ox, oy);
  walkItems(Lc, fig.items, painter);
  Lc.setTransform(1, 0, 0, 1, 0, 0);

  // snap every cell to one yarn colour, drop half-covered cells, add the dark wool outline
  const cols = new Set([WOOL]); collectColours(fig.items, cols);
  const pal = [...cols].map(toRGB);
  const img = Lc.getImageData(0, 0, w, h), d = img.data;
  const solid = new Uint8Array(w * h);
  for (let i = 0, p = 0; p < w * h; p++, i += 4) {
    if (d[i + 3] >= 110) {
      let best = 0, bd = 1e9;
      for (let k = 0; k < pal.length; k++) { const c = pal[k]; const dd = (c[0] - d[i]) ** 2 + (c[1] - d[i + 1]) ** 2 + (c[2] - d[i + 2]) ** 2; if (dd < bd) { bd = dd; best = k; } }
      d[i] = pal[best][0]; d[i + 1] = pal[best][1]; d[i + 2] = pal[best][2]; d[i + 3] = 255; solid[p] = 1;
    } else d[i + 3] = 0;
  }
  const wool = toRGB(WOOL);
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
    const p = yy * w + xx; if (solid[p]) continue;
    if ((xx > 0 && solid[p - 1]) || (xx < w - 1 && solid[p + 1]) || (yy > 0 && solid[p - w]) || (yy < h - 1 && solid[p + w])) {
      const i = p * 4; d[i] = wool[0]; d[i + 1] = wool[1]; d[i + 2] = wool[2]; d[i + 3] = 255;
    }
  }
  Lc.putImageData(img, 0, 0);
  drawFaceCells(fig, facing, x0, bb.y0, spec);

  // upscale crisp and lay the stitch texture over the cells
  const cp = CELL * scale;
  const bw = Math.ceil(w * cp), bh = Math.ceil(h * cp);
  if (B.width < bw || B.height < bh) { B.width = Math.max(B.width, bw); B.height = Math.max(B.height, bh); }
  Bc.setTransform(1, 0, 0, 1, 0, 0); Bc.clearRect(0, 0, B.width, B.height);
  Bc.imageSmoothingEnabled = false;
  Bc.drawImage(L, 0, 0, w, h, 0, 0, w * cp, h * cp);
  Bc.globalCompositeOperation = 'source-atop';
  const pat = Bc.createPattern(weaveTile(), 'repeat');
  pat.setTransform(new DOMMatrix().scale(cp / 16));
  Bc.fillStyle = pat; Bc.fillRect(0, 0, bw, bh);
  Bc.globalCompositeOperation = 'source-over';
  const prev = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(B, 0, 0, bw, bh, x + x0 * scale - cp, y + bb.y0 * scale - cp, bw, bh);
  ctx.imageSmoothingEnabled = prev;
}

// The face is stitched cell by cell so it stays crisp and friendly on the grid.
function drawFaceCells(fig, facing, x0, y0, spec) {
  const f = fig.face, G = faceGeom(f), hd = fig.head;
  const cs = Math.cos(hd.rot), sn = Math.sin(hd.rot);
  const toL = (lx, ly) => {
    const wx = hd.x + lx * cs - ly * sn, wy = hd.y + lx * sn + ly * cs;
    return [Math.floor((facing * wx - x0) / CELL + 1), Math.floor((wy - y0) / CELL + 1)];
  };
  const px = (c, cx, cy, ww = 1, hh = 1) => { Lc.fillStyle = c; Lc.fillRect(cx, cy, ww, hh); };
  const dark = '#24120c', white = '#fff6e6';
  const big = f.kid ? 2 : 1;
  // cheeks
  if (f.cheek) for (const c of G.cheeks) { const [cx, cy] = toL(c[0], c[1]); px(f.cheek, cx, cy, big, 1); }
  // eyes
  for (const e of G.eyes) {
    const [cx, cy] = toL(e[0] + G.look[0] * 1.5, e[1] + G.look[1] * 1.5);
    const ex = facing > 0 ? cx : cx - (big - 1);
    if (G.happyEyes) { px(dark, ex - 1, cy + 1); px(dark, ex, cy); if (big > 1) px(dark, ex + 1, cy); px(dark, ex + big, cy + 1); }
    else if (f.blink > 0.45 || G.softEyes) px(dark, ex, cy + 1, big + (f.kid ? 0 : 1), 1);
    else {
      px(dark, ex, cy, big, 2);
      if (f.kid) px(white, facing > 0 ? ex + 1 : ex, cy, 1, 1);
    }
    // brows: grown-ups always, everyone when sad or amazed
    if (!f.kid || f.expr === 'sad' || f.expr === 'wonder') {
      const by = cy - (f.expr === 'wonder' ? 3 : 2);
      if (f.expr === 'sad') { px(f.brow, ex - 1, by + 1); px(f.brow, ex, by); px(f.brow, ex + 1, by); }
      else px(f.brow, ex - (f.kid ? 0 : 1), by, f.kid ? 2 : 3, 1);
    }
  }
  // nose (a single darker stitch)
  if (!f.kid) { const [nx, ny] = toL(G.nose[0], G.nose[1]); px('rgba(70,30,15,0.55)', nx, ny); }
  // mouth: closed unless talking
  const [mx, my] = toL(G.mouth[0], G.mouth[1]);
  if (f.talk > 0.04) {
    const hh = 1 + Math.round(f.talk * 2);
    px('#5a1414', mx - 1, my, 3, hh); if (hh > 2) px('#d0645a', mx, my + hh - 1);
  } else if (f.expr === 'sad') {
    px(dark, mx - 1, my + 1); px(dark, mx, my); px(dark, mx + 1, my + 1);
  } else {
    const wide = G.happyEyes || f.expr === 'sing';
    px(dark, mx - 1 - (wide ? 1 : 0), my); px(dark, mx, my + 1, 1 + (wide ? 1 : 0), 1); px(dark, mx + 1 + (wide ? 1 : 0), my);
  }
}
