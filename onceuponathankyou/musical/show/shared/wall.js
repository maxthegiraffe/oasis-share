// shared/wall.js: the wall of the Earth, the show's one set.
//
// One great curved hillside on a stage at night, eight homes set into it at different heights, each with ONE
// arched window, each home drawn in its own family's art style (README table). Everything is code: no images.
//
//   drawWall(ctx, {t, warm, glow, camera, dark, billboard, smooth})
//     t        seconds (the scene clock). Everything is a function of t (seeded, no Math.random per frame).
//     warm     {us:0..1, brazil, oman, japan, peru, korea, france, israel}: 1 = warm gold window with the
//              family's thank-you word glowing above it in its own script; 0 = cold blue screen light (MORE has
//              it). Missing families count as 0. When a value jumps, the wall animates the change itself
//              (flicker, gold bloom, sparks, about 1.4 s); on a seek (t jumps) it snaps, so any t draws right.
//              Pass smooth:false to use the values exactly as given (then ramp them yourself).
//     glow     0..1 overall light: 0 = deep night, 1 = dawn / daylight.
//     camera   {x, y, zoom} in stage units: the stage point at the centre of the frame and the zoom
//              (default {x:960, y:540, zoom:1} = the whole wall).
//     dark     optional: a number or {fam:0..1}; 1 = that window has no light at all (the power is out).
//     billboard optional 0..1: how lit MORE's billboard above the Seoul tower is (default 0.25, a faint flicker).
//
//   windows: {fam: {x, y, w, h}}: centre and size of each family's arched window in stage units.
//
//   windowShot(ctx, fam, k, drawInside, wallOpts)
//     The transition every scene uses. k = 0 is the whole wall (identical to drawWall with the default camera),
//     k = 1 is fully inside the family's window: the camera flies into the arched window, its casements swing
//     open, its frame grows past the edges of the frame and drawInside(ctx) (which paints the scene seen through
//     the window, on the normal 1920x1080 stage) fills the frame. Open a scene with k 0 -> 1, close it 1 -> 0.
//     wallOpts = the same {t, warm, glow, dark, billboard} as drawWall; any left out reuse the last values drawn
//     on this ctx.
//
// The ctx may already carry a transform (the stage's pixel scaling): this module only ever save/translate/
// scale/restore on top of it, never setTransform.

const W = 1920, H = 1080, TAU = Math.PI * 2;

export const FAMILIES = ['france', 'korea', 'israel', 'japan', 'oman', 'us', 'brazil', 'peru']; // top to bottom

export const windows = {
  france: { x: 960, y: 238, w: 64, h: 96 },
  korea: { x: 1200, y: 340, w: 54, h: 80 },
  israel: { x: 712, y: 426, w: 58, h: 86 },
  japan: { x: 1262, y: 518, w: 58, h: 84 },
  oman: { x: 612, y: 590, w: 56, h: 82 },
  us: { x: 1440, y: 650, w: 56, h: 84 },
  brazil: { x: 465, y: 692, w: 56, h: 84 },
  peru: { x: 968, y: 786, w: 56, h: 80 },
};

const LATIN = 'italic 600 SIZEpx "Baskerville", Georgia, "Times New Roman", serif';
export const WORDS = {
  us: { text: 'thank you', font: LATIN, size: 30 },
  brazil: { text: 'obrigado', font: LATIN, size: 30 },
  oman: { text: 'شكراً', font: '600 SIZEpx "Geeza Pro", "Damascus", "Al Nile", "Noto Naskh Arabic", "Arial", serif', size: 40 },
  japan: { text: 'ありがとう', font: '600 SIZEpx "Hiragino Mincho ProN", "Yu Mincho", "Noto Serif JP", serif', size: 28 },
  peru: { text: 'muchas gracias', font: LATIN, size: 28 },
  korea: { text: '감사합니다', font: '600 SIZEpx "Apple SD Gothic Neo", "Nanum Myeongjo", "Noto Sans KR", sans-serif', size: 28 },
  france: { text: 'merci beaucoup', font: LATIN, size: 30 },
  israel: { text: 'תודה רבה', font: '600 SIZEpx "Arial Hebrew", "Noto Serif Hebrew", "Times New Roman", serif', size: 32 },
};

// ------------------------------------------------------------------ small helpers
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const easeIO = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
function rng(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const hash2 = (a, b) => hash(a * 57.3 + b * 131.9);
const noise1 = (x) => { const i = Math.floor(x), f = x - i; const u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u); };
const mix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const rgba = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const hexCache = new Map();
function hex(h) {
  let v = hexCache.get(h);
  if (!v) { const n = parseInt(h.slice(1), 16); v = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; hexCache.set(h, v); }
  return v;
}
// Stage light on the set: moonlit blue at night, warm at dawn. sh() tints a set colour by it.
let LIGHT = [1, 1, 1];
function setLight(glow) { LIGHT = mix([0.5, 0.56, 0.86], [1.0, 0.95, 0.88], glow); }
function shc(h) { const c = typeof h === 'string' ? hex(h) : h; return [c[0] * LIGHT[0], c[1] * LIGHT[1], c[2] * LIGHT[2]]; }
function sh(h, a = 1) { return rgba(shc(h), a); }
const FSEED = { france: 1, korea: 2, israel: 3, japan: 4, oman: 5, us: 6, brazil: 7, peru: 8 };
const mkCanvas = (w, h) => {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
};

function archPath(ctx, x, y, w, h) {
  const l = x - w / 2, top = y - h / 2, r = w / 2;
  ctx.moveTo(l, y + h / 2);
  ctx.lineTo(l, top + r);
  ctx.arc(x, top + r, r, Math.PI, 0);
  ctx.lineTo(l + w, y + h / 2);
  ctx.closePath();
}
function polyPath(ctx, pts) { ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); }
function smoothPath(ctx, pts, closed = true) { // Catmull-Rom through points
  const n = pts.length;
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n - (closed ? 0 : 1); i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
}

// ------------------------------------------------------------------ per-ctx state (smoothing of warm values)
const STATES = new WeakMap();
function stateFor(ctx) {
  let s = STATES.get(ctx);
  if (!s) { s = { t: null, shown: {}, last: {} }; STATES.set(ctx, s); }
  return s;
}
function famValue(v, f, def = 0) { if (v == null) return def; if (typeof v === 'number') return clamp(v); return clamp(v[f] ?? def); }
function smoothWarm(st, target, t, smoothOn) {
  const dt = st.t == null ? 1e9 : t - st.t;
  const jump = !smoothOn || dt < 0 || dt > 0.5;
  const out = {};
  for (const f of FAMILIES) {
    const tv = famValue(target, f, 0);
    let cur = st.shown[f];
    if (jump || cur == null) cur = tv;
    else { const step = dt / 1.4; cur += clamp(tv - cur, -step, step); }
    st.shown[f] = cur; out[f] = cur;
  }
  st.t = t;
  return out;
}

// ------------------------------------------------------------------ window light
const COLD = [110, 168, 255], WARM = [255, 186, 92], INTERIOR = [14, 16, 30];
function lightOf(fam, S) {
  const w = S.warm[fam], d = S.dark[fam], t = S.t, sd = FSEED[fam];
  const c = mix(COLD, WARM, smooth(0.15, 0.85, w));
  const tv = 0.72 + 0.28 * noise1(t * 5 + sd * 13.7);          // a screen's restless light
  const candle = 0.9 + 0.1 * noise1(t * 2.7 + sd * 7.1);       // a lamp's gentle one
  let inten = lerp(tv, candle, w);
  const trans = Math.sin(Math.PI * clamp(w));                 // > 0 only while changing
  if (trans > 0.02) {
    const stutter = noise1(t * 16 + sd * 3) > 0.55 ? 0.35 : 1;
    inten = inten * lerp(1, stutter, trans * (1 - w)) + trans * trans * 0.5 * w;
  }
  inten *= 1 - d;
  return { c, inten, trans, w };
}

function drawGlass(ctx, fam, S, L) {
  const { x, y, w, h } = windows[fam];
  ctx.save();
  ctx.beginPath(); archPath(ctx, x, y, w, h); ctx.clip();
  ctx.fillStyle = rgba(INTERIOR); ctx.fillRect(x - w, y - h, w * 2, h * 2);
  const g = ctx.createRadialGradient(x, y + h * 0.2, 1, x, y + h * 0.05, h * 0.75);
  const hot = mix(L.c, [255, 255, 240], 0.45);
  g.addColorStop(0, rgba(hot, L.inten));
  g.addColorStop(0.45, rgba(L.c, 0.85 * L.inten));
  g.addColorStop(1, rgba(mix(L.c, INTERIOR, 0.55), 0.7 * L.inten));
  ctx.fillStyle = g; ctx.fillRect(x - w, y - h, w * 2, h * 2);
  // someone inside: head bowed over a glowing phone when cold, lifted when warm
  if (L.inten > 0.05) {
    const bow = 1 - smooth(0.3, 0.9, L.w), side = (FSEED[fam] % 2 ? -1 : 1) * w * 0.12;
    const sway = Math.sin(S.t * 0.7 + FSEED[fam]) * w * 0.015;
    const hx = x + side + sway + bow * side * 0.2, hy = y + h * 0.16 + bow * h * 0.07;
    ctx.fillStyle = rgba([8, 9, 18], 0.8 * Math.min(1, L.inten + 0.2));
    ctx.beginPath(); ctx.ellipse(x + side, y + h * 0.5, w * 0.27, h * 0.22, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(hx, hy, w * 0.13, 0, TAU); ctx.fill();
    if (bow > 0.05) { // phone glow lighting the face from below
      const pg = ctx.createRadialGradient(hx, hy + h * 0.12, 0, hx, hy + h * 0.12, w * 0.3);
      pg.addColorStop(0, `rgba(190,220,255,${0.75 * bow * L.inten})`); pg.addColorStop(1, 'rgba(120,170,255,0)');
      ctx.fillStyle = pg; ctx.fillRect(hx - w * 0.3, hy - w * 0.2, w * 0.6, w * 0.6);
      ctx.fillStyle = `rgba(225,240,255,${bow * L.inten})`;
      ctx.fillRect(hx - w * 0.05, hy + h * 0.1, w * 0.1, h * 0.04);
    }
  }
  ctx.restore();
}

// casements: muntins in the family's style. open 0..1 swings each half out on its hinge.
function drawPanes(ctx, fam, S, L, open = 0) {
  const { x, y, w, h } = windows[fam];
  const ang = open * Math.PI * 0.48;
  for (const half of [-1, 1]) {
    const hx = x + half * w / 2, sx = Math.cos(ang);
    ctx.save();
    ctx.translate(hx, 0); ctx.scale(sx, 1); ctx.translate(-hx, 0);
    ctx.beginPath(); archPath(ctx, x, y, w, h); ctx.clip();
    ctx.beginPath(); ctx.rect(half < 0 ? x - w / 2 : x, y - h, w / 2, h * 2); ctx.clip();
    if (open > 0) { ctx.fillStyle = `rgba(10,12,24,${0.25 + open * 0.5})`; ctx.fillRect(x - w / 2, y - h, w, h * 2); }
    paneStyle(ctx, fam, x, y, w, h, L);
    // glass sheen
    const sg = ctx.createLinearGradient(x - w / 2, y - h / 2, x + w / 2, y + h / 2);
    sg.addColorStop(0.3, 'rgba(255,255,255,0)'); sg.addColorStop(0.42, 'rgba(255,255,255,0.10)'); sg.addColorStop(0.5, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg; ctx.fillRect(x - w / 2, y - h / 2, w, h);
    ctx.restore();
  }
}
function paneStyle(ctx, fam, x, y, w, h, L) {
  const top = y - h / 2, bot = y + h / 2, l = x - w / 2, r = x + w / 2, ac = top + w / 2;
  const line = (x1, y1, x2, y2) => { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); };
  ctx.beginPath();
  let col = '#f4eee0', lw = 2;
  if (fam === 'us') { col = '#f7f1e3'; lw = 2.6; line(x, top, x, bot); line(l, y - h * 0.02, r, y - h * 0.02); line(l, y + h * 0.24, r, y + h * 0.24); fanlight(); }
  else if (fam === 'france') { col = '#262a36'; lw = 1.6; line(x, top, x, bot); for (const f of [0.1, 0.28, 0.46]) line(l, y + h * (f - 0.1) + 4, r, y + h * (f - 0.1) + 4); fanlight(); }
  else if (fam === 'korea') { // hanji paper grid, the paper glows with the light
    ctx.fillStyle = rgba(mix([250, 244, 230], L.c, 0.4), 0.22 * (0.4 + L.inten)); ctx.fillRect(l, top, w, h);
    col = '#fbf6ec'; lw = 1.2; for (let i = 1; i < 4; i++) line(l + (w * i) / 4, top, l + (w * i) / 4, bot); for (let j = 1; j < 6; j++) line(l, top + (h * j) / 6, r, top + (h * j) / 6);
  } else if (fam === 'japan') { // shoji: paper lit from inside, dark wooden lattice
    ctx.fillStyle = rgba(mix([245, 236, 214], L.c, 0.35), 0.35 * (0.3 + L.inten)); ctx.fillRect(l, top, w, h);
    col = '#2e2219'; lw = 1.6; for (let i = 1; i < 4; i++) line(l + (w * i) / 4, top, l + (w * i) / 4, bot); for (let j = 1; j < 7; j++) line(l, top + (h * j) / 7, r, top + (h * j) / 7);
  } else if (fam === 'oman') { // mashrabiya diamonds
    col = '#d8dde6'; lw = 1; const s = w / 5;
    for (let i = -8; i < 8; i++) { line(l + i * s, bot, l + i * s + h, bot - h); line(l + i * s, top, l + i * s + h, top + h); }
    line(x, top, x, bot);
  } else if (fam === 'israel') { col = '#f0d79a'; lw = 1.8; line(x, top, x, bot); line(l, y + h * 0.12, r, y + h * 0.12); fanlight(6); }
  else if (fam === 'brazil') { col = '#2e6fdc'; lw = 2.4; line(x, top, x, bot); line(l, y + h * 0.15, r, y + h * 0.15); }
  else if (fam === 'peru') { col = '#7a3a1c'; lw = 2.4; line(x, top, x, bot); line(l, y, r, y); line(l, y + h * 0.28, r, y + h * 0.28); }
  ctx.strokeStyle = sh(col); ctx.lineWidth = lw; ctx.stroke();
  function fanlight(n = 4) { line(l, ac, r, ac); for (let i = 1; i < n; i++) { const a = Math.PI + (Math.PI * i) / n; line(x, ac, x + Math.cos(a) * w / 2, ac + Math.sin(a) * w / 2); } }
}

const FRAME = {
  france: { col: '#e9dcc0', in: '#2b2f3d', lw: 0.16 },
  korea: { col: '#fbf6ec', in: '#c9bfd8', lw: 0.12 },
  israel: { col: '#f0d79a', in: '#b8954e', lw: 0.14 },
  japan: { col: '#3a2a1e', in: '#20160f', lw: 0.16 },
  oman: { col: '#b89566', in: '#e4e8ee', lw: 0.2 },
  us: { col: '#f7f1e3', in: '#b23a2e', lw: 0.14 },
  brazil: { col: '#2e6fdc', in: '#f7c531', lw: 0.16 },
  peru: { col: '#c8382c', in: '#f2b134', lw: 0.2 },
};
function drawFrame(ctx, fam, S) {
  const { x, y, w, h } = windows[fam], F = FRAME[fam], lw = w * F.lw, t = S.t;
  // shutters first (they sit beside the arch)
  if (fam === 'us' || fam === 'brazil') {
    for (const s of [-1, 1]) {
      const sx = x + s * (w / 2 + lw / 2 + w * 0.2), sw = w * 0.36, sy = y + w * 0.12, shh = h - w * 0.24;
      ctx.fillStyle = sh(fam === 'us' ? '#3f6b4a' : '#ef5b8c');
      ctx.fillRect(sx - sw / 2, sy - shh / 2, sw, shh);
      ctx.strokeStyle = sh(fam === 'us' ? '#f3e6c4' : '#ffd9e6', 0.8); ctx.lineWidth = 1;
      if (fam === 'us') { ctx.setLineDash([3, 2.5]); ctx.strokeRect(sx - sw / 2 + 2.5, sy - shh / 2 + 2.5, sw - 5, shh - 5); ctx.setLineDash([]); }
      else { ctx.beginPath(); for (let i = 1; i < 9; i++) { ctx.moveTo(sx - sw / 2 + 2, sy - shh / 2 + (shh * i) / 9); ctx.lineTo(sx + sw / 2 - 2, sy - shh / 2 + (shh * i) / 9); } ctx.stroke(); }
    }
  }
  ctx.beginPath(); archPath(ctx, x, y, w + lw, h + lw);
  ctx.strokeStyle = sh(F.col); ctx.lineWidth = lw; ctx.stroke();
  ctx.beginPath(); archPath(ctx, x, y, w, h);
  ctx.strokeStyle = sh(F.in, 0.8); ctx.lineWidth = Math.max(1, lw * 0.25); ctx.stroke();
  // sill
  const sl = w * 1.36, sy = y + h / 2 + lw * 0.2;
  ctx.fillStyle = sh(F.col); ctx.fillRect(x - sl / 2, sy, sl, w * 0.11);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x - sl / 2, sy + w * 0.11, sl, w * 0.04);
  // family accents
  if (fam === 'israel' || fam === 'oman') { // lace dots / studs along the arch
    ctx.fillStyle = sh(fam === 'israel' ? '#14204a' : '#e4e8ee', fam === 'israel' ? 0.9 : 0.7);
    const R = w / 2 + lw / 2, cy = y - h / 2 + w / 2;
    for (let i = 0; i <= 10; i++) { const a = Math.PI + (Math.PI * i) / 10; ctx.beginPath(); ctx.arc(x + Math.cos(a) * R, cy + Math.sin(a) * R, lw * 0.22, 0, TAU); ctx.fill(); }
    for (let i = 1; i < 5; i++) for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x + s * R, cy + (i * (h - w / 2)) / 5, lw * 0.22, 0, TAU); ctx.fill(); }
  }
  if (fam === 'peru') { // woven stripes on the frame
    ctx.save(); ctx.setLineDash([3, 3]); ctx.lineDashOffset = 0;
    ctx.beginPath(); archPath(ctx, x, y, w + lw, h + lw); ctx.strokeStyle = sh('#f2b134'); ctx.lineWidth = lw * 0.3; ctx.stroke();
    ctx.restore();
  }
  if (fam === 'korea') { // a pastel flower pot on the sill, nodding
    const px = x + w * 0.42, py = sy;
    ctx.fillStyle = sh('#e9a6b5'); ctx.fillRect(px - 6, py - 9, 12, 9);
    ctx.save(); ctx.translate(px, py - 9); ctx.rotate(Math.sin(t * 1.1) * 0.08);
    ctx.fillStyle = sh('#8cc9a0'); ctx.beginPath(); ctx.ellipse(-4, -6, 3, 6, -0.5, 0, TAU); ctx.ellipse(4, -7, 3, 6, 0.5, 0, TAU); ctx.fill();
    ctx.fillStyle = sh('#f7d36b'); ctx.beginPath(); ctx.arc(0, -13, 3, 0, TAU); ctx.fill(); ctx.restore();
  }
  if (fam === 'israel') { // two Shabbat candles on the sill, flames flicker
    for (const s of [-1, 1]) {
      const cx = x + s * w * 0.3, cy = sy;
      ctx.fillStyle = sh('#f7f0dc'); ctx.fillRect(cx - 2, cy - 12, 4, 12);
      const fl = 0.8 + 0.2 * noise1(t * 7 + s * 3);
      ctx.fillStyle = `rgba(255,200,90,${0.9 * fl})`; ctx.beginPath(); ctx.ellipse(cx, cy - 16, 2 * fl, 4 * fl, Math.sin(t * 3 + s) * 0.15, 0, TAU); ctx.fill();
    }
  }
  if (fam === 'france') { // a wrought-iron balconette under the sill
    const by = sy + w * 0.15, bw = sl * 0.9;
    ctx.strokeStyle = sh('#20242e'); ctx.lineWidth = 1.4; ctx.beginPath();
    ctx.moveTo(x - bw / 2, by); ctx.lineTo(x + bw / 2, by); ctx.moveTo(x - bw / 2, by + 10); ctx.lineTo(x + bw / 2, by + 10);
    for (let i = 0; i <= 10; i++) { const bx = x - bw / 2 + (bw * i) / 10; ctx.moveTo(bx, by); ctx.lineTo(bx, by + 10); }
    ctx.stroke();
    ctx.beginPath(); for (let i = 0; i < 5; i++) { const bx = x - bw / 2 + (bw * (i + 0.5)) / 5; ctx.moveTo(bx + 3, by + 5); ctx.arc(bx, by + 5, 3, 0, TAU); } ctx.stroke();
  }
}

// ------------------------------------------------------------------ static geometry (seeded, built once)
const HILL = [[30, 930], [150, 885], [250, 828], [320, 770], [372, 712], [430, 650], [488, 578], [548, 512],
  [600, 462], [650, 404], [716, 342], [790, 292], [870, 258], [960, 248], [1050, 256], [1120, 276], [1180, 300],
  [1260, 350], [1350, 418], [1430, 486], [1520, 552], [1600, 616], [1680, 690], [1760, 772], [1840, 860], [1900, 930]];
const R0 = rng(77);
const STARS = Array.from({ length: 260 }, () => ({ x: R0() * 2200 - 140, y: Math.pow(R0(), 1.4) * 760, r: 0.5 + Math.pow(R0(), 3) * 2.2, ph: R0() * TAU, sp: 0.6 + R0() * 2.4, warm: R0() < 0.25 }));
const STRATA = Array.from({ length: 34 }, () => { const x = 250 + R0() * 1450, y = 330 + R0() * 560; return { x, y, len: 40 + R0() * 120, bow: (R0() - 0.5) * 20, a: 0.06 + R0() * 0.1 }; });
const BOULDERS = Array.from({ length: 26 }, () => ({ x: 280 + R0() * 1400, y: 380 + R0() * 520, rx: 8 + R0() * 22, ry: 6 + R0() * 12, sh: R0() }));
const TUFTS = [];
for (let i = 0; i < HILL.length - 1; i++) {
  const [x0, y0] = HILL[i], [x1, y1] = HILL[i + 1];
  for (let j = 0; j < 4; j++) { const u = R0(); TUFTS.push({ x: lerp(x0, x1, u), y: lerp(y0, y1, u) + 3, h: 6 + R0() * 10, ph: R0() * TAU, c: R0() }); }
}
const MOUNT_A = Array.from({ length: 30 }, (_, i) => [i * 72 - 100, 640 - Math.abs(Math.sin(i * 1.7)) * 120 - R0() * 40]);
const MOUNT_B = Array.from({ length: 24 }, (_, i) => [i * 92 - 120, 720 - Math.abs(Math.sin(i * 2.3 + 1)) * 90 - R0() * 30]);

// terraces (retaining walls) under the homes: [x0, x1, y]
const TERRACES = [[850, 1070, 300], [1085, 1355, 432], [608, 818, 484], [1120, 1395, 568], [476, 712, 648], [1336, 1600, 708], [340, 590, 748], [740, 1320, 848]];
const TERRACE_STONES = TERRACES.map(([a, b, y], i) => { const r = rng(300 + i); const out = []; for (let row = 0; row < 2; row++) for (let x = a + (row ? 6 : 0); x < b; x += 12 + r() * 6) out.push([x, y + 2 + row * 9, 10 + r() * 4]); return out; });
const SHRUBS = [[800, 470, 1, 0], [600, 700, 0.9, 0], [1040, 460, 1.1, 1], [1065, 470, 0.8, 1], [880, 560, 1, 0], [1010, 620, 1.2, 0], [760, 700, 0.9, 1],
  [1150, 650, 1, 0], [1300, 760, 1, 0], [690, 790, 1.1, 0], [520, 820, 0.9, 0], [1500, 790, 1, 1], [1530, 800, 0.8, 1], [400, 860, 1, 0], [1700, 860, 1, 0],
  [930, 380, 0.9, 0], [1000, 420, 1.1, 1], [840, 640, 1, 1], [1240, 820, 0.8, 0], [240, 880, 1, 1]];
const STAIRS = [[560, 748, 600, 648], [700, 648, 758, 484], [812, 484, 870, 300], [1095, 432, 1135, 568], [1380, 568, 1420, 708], [1075, 848, 1240, 708], [600, 848, 560, 748]];

// ---------- France: impressionist dabs
const FR = (() => {
  const r = rng(11), buckets = new Map();
  const add = (col, d) => { if (!buckets.has(col)) buckets.set(col, []); buckets.get(col).push(d); };
  const region = (test, x0, x1, y0, y1, step, cols, ang, aj, l, w) => {
    for (let y = y0; y < y1; y += step) for (let x = x0; x < x1; x += step) {
      const px = x + r() * step, py = y + r() * step; if (!test(px, py)) continue;
      add(cols[(r() * cols.length) | 0], { x: px, y: py, a: ang + (r() - 0.5) * aj, l: l * (0.7 + r() * 0.6), w: w * (0.7 + r() * 0.6), p: r() * TAU });
    }
  };
  const roofT = (x, y) => { const u = (y - 112) / 58; return y >= 112 && y < 170 && x > lerp(898, 872, u) && x < lerp(1022, 1048, u); };
  region((x, y) => y > 256 - (x - 800) * 0.1 && y < 302, 796, 872, 236, 302, 6, ['#556486', '#475374', '#6a789b', '#c2876a'], -0.3, 0.6, 5, 2.2);
  region((x, y) => y > 262 + (x - 1050) * 0.12 && y < 302, 1050, 1124, 256, 302, 6, ['#556486', '#475374', '#6a789b', '#a7b5cf'], 0.3, 0.6, 5, 2.2);
  region(roofT, 870, 1050, 112, 170, 5, ['#5d6b8c', '#6e7ea3', '#4b5877', '#7d8db0', '#8e9cbd'], -0.15, 0.7, 5, 2.2);
  region(() => true, 912, 930, 88, 114, 4, ['#b8674a', '#a65a40', '#c97c5c'], 1.4, 0.4, 3.5, 1.8);
  region(() => true, 990, 1008, 92, 114, 4, ['#b8674a', '#a65a40', '#c97c5c'], 1.4, 0.4, 3.5, 1.8);
  region(() => true, 866, 1054, 166, 176, 4, ['#f6eed8', '#e7dabd', '#fff6e0'], 0, 0.3, 5, 2);
  region(() => true, 868, 1052, 176, 300, 6, ['#e7d8b8', '#d8c49e', '#cdb894', '#e9cfb0', '#c4b8a6', '#b7a7c2'], 1.35, 0.5, 5.5, 2.4);
  return [...buckets.entries()].map(([col, list]) => ({ col, list }));
})();

// ---------- Korea: hanji paper towers
const KO = [
  { x0: 1236, x1: 1322, y0: 222, col: '#d9cdea', d: 0.6 },
  { x0: 1290, x1: 1350, y0: 296, col: '#f2d3d8', d: 0.3 },
  { x0: 1092, x1: 1162, y0: 300, col: '#cfe6d8', d: 0.45 },
  { x0: 1146, x1: 1254, y0: 262, col: '#f6e6cf', d: 1 },
].map((L, i) => {
  const r = rng(40 + i), edge = [];
  for (let x = L.x0; x <= L.x1; x += 4) edge.push([x, L.y0 + (r() - 0.5) * 3]);
  const fibers = Array.from({ length: 12 }, () => { const x = L.x0 + r() * (L.x1 - L.x0), y = L.y0 + r() * (432 - L.y0); return [x, y, x + (r() - 0.5) * 16, y + (r() - 0.5) * 10]; });
  return { ...L, edge, fibers };
});

// ---------- Japan: sumi-e brush strokes
function brush(r, pts, w0, w1, jit = 0.35, n = 18) {
  const L = [], R = [];
  const at = (u) => { const f = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), k = f - i; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; };
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), p = at(u), q = at(Math.min(1, u + 0.02)), p0 = at(Math.max(0, u - 0.02));
    const dx = q[0] - p0[0], dy = q[1] - p0[1], len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
    const taper = Math.pow(Math.sin(Math.PI * clamp(u * 0.92 + 0.06)), 0.45);
    const wd = lerp(w0, w1, u) * taper * (1 + (r() - 0.5) * jit) / 2;
    L.push([p[0] + nx * wd, p[1] + ny * wd]); R.push([p[0] - nx * wd, p[1] - ny * wd]);
  }
  return L.concat(R.reverse());
}
const JP = (() => {
  const r = rng(55), strokes = [];
  const S = (pts, w0, w1, a, col = '#16130f') => strokes.push({ poly: brush(r, pts, w0, w1), a, col });
  // tile lines on the roof
  for (let i = 0; i <= 16; i++) { const u = i / 16, xt = lerp(1198, 1328, u), xb = lerp(1136, 1392, u); S([[xt, 428], [lerp(xt, xb, 0.5), 448 + Math.sin(u * Math.PI) * 2], [xb, 470]], 2.2, 1.2, 0.35, '#5a544c'); }
  S([[1120, 462], [1150, 470], [1260, 473], [1370, 470], [1404, 460]], 7, 6, 0.95); // eave
  S([[1186, 428], [1262, 424], [1340, 428]], 8, 7, 0.95); // ridge
  S([[1180, 420], [1186, 428]], 6, 4, 0.9); S([[1346, 420], [1340, 428]], 6, 4, 0.9);
  for (const px of [1168, 1214, 1310, 1357]) S([[px, 474], [px + 0.5, 520], [px, 566]], 5, 4, 0.85, '#2a2018');
  S([[1160, 478], [1365, 477]], 4, 3, 0.8, '#2a2018'); S([[1156, 566], [1368, 566]], 6, 5, 0.9, '#2a2018');
  S([[1150, 574], [1380, 573]], 3, 2, 0.4, '#5a544c');
  for (let i = 0; i < 4; i++) S([[1222 + i * 22, 484], [1222 + i * 22, 556]], 1.2, 1, 0.25, '#5a544c');
  // a pine branch hanging over the roof (sways)
  const branch = [];
  const B = (pts, w0, w1, a, col = '#16130f') => branch.push({ poly: brush(r, pts, w0, w1), a, col });
  B([[1080, 470], [1100, 430], [1140, 412], [1190, 404], [1220, 398]], 9, 3, 0.9);
  B([[1130, 415], [1150, 390], [1172, 384]], 4, 2, 0.85);
  for (let i = 0; i < 26; i++) { const u = r(), bx = lerp(1110, 1225, u), by = lerp(418, 396, u) - r() * 24, a = -Math.PI / 2 + (r() - 0.5) * 2.2; B([[bx, by], [bx + Math.cos(a) * 14, by + Math.sin(a) * 9]], 2.2, 0.6, 0.55 + r() * 0.3, '#24331f'); }
  const grain = Array.from({ length: 220 }, () => [1150 + r() * 230, 420 + r() * 160, r()]);
  const crack = [[1112, 548], [1120, 556], [1117, 563], [1128, 570], [1124, 578]];
  return { strokes, branch, grain, crack };
})();

// ---------- Israel: papercut house
function star6(ctx, cx, cy, R) { const pts = []; for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 6, rr = i % 2 ? R * 0.577 : R; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } polyPath(ctx, pts); }
function leafHole(ctx, cx, cy, l, a) { const ca = Math.cos(a), sa = Math.sin(a); ctx.moveTo(cx - ca * l, cy - sa * l); ctx.quadraticCurveTo(cx - sa * l * 0.5, cy + ca * l * 0.5, cx + ca * l, cy + sa * l); ctx.quadraticCurveTo(cx + sa * l * 0.5, cy - ca * l * 0.5, cx - ca * l, cy - sa * l); }
function israelPaper(ctx) {
  // outline: walls with scalloped top shoulders and a dome
  ctx.moveTo(622, 486);
  ctx.lineTo(622, 378);
  for (let x = 622; x < 670; x += 12) ctx.arc(x + 6, 378, 6, Math.PI, 0);
  ctx.lineTo(670, 372);
  ctx.arc(712, 372, 42, Math.PI, 0);
  ctx.lineTo(754, 378);
  for (let x = 754; x < 802; x += 12) ctx.arc(x + 6, 378, 6, Math.PI, 0);
  ctx.lineTo(802, 486); ctx.closePath();
  // dome finial
  ctx.moveTo(712, 318); ctx.arc(712, 322, 5, -Math.PI / 2, Math.PI * 1.5); ctx.rect(711, 326, 2, 6);
  // holes: star of David in the dome, radial slits, lace rows, symmetric vines, base arches
  star6(ctx, 712, 350, 11);
  for (let i = 0; i < 7; i++) { const a = Math.PI + (Math.PI * (i + 0.5)) / 7; if (i === 3) continue; leafHole(ctx, 712 + Math.cos(a) * 30, 372 + Math.sin(a) * 30, 6, a); }
  for (const s of [-1, 1]) {
    const cx = 712 + s * 64;
    for (let j = 0; j < 4; j++) { const yy = 396 + j * 18; ctx.moveTo(cx + 3, yy); ctx.arc(cx, yy, 3, 0, TAU); leafHole(ctx, cx - 9, yy + 8, 5.5, -0.6); leafHole(ctx, cx + 9, yy + 8, 5.5, 0.6); }
    ctx.moveTo(cx + 7, 388); ctx.arc(cx, 388, 7, 0, TAU);
  }
  for (let x = 632; x <= 792; x += 10) { if (Math.abs(x - 712) < 40) continue; ctx.moveTo(x + 2.5, 478); ctx.arc(x, 478, 2.5, 0, TAU); }
  for (let x = 640; x <= 790; x += 30) { if (Math.abs(x - 712) < 46) continue; ctx.moveTo(x - 6, 470); ctx.lineTo(x - 6, 464); ctx.arc(x, 464, 6, Math.PI, 0); ctx.lineTo(x + 6, 470); ctx.closePath(); }
}
function olivePaper(ctx) {
  ctx.moveTo(574, 486); ctx.quadraticCurveTo(580, 460, 572, 440); ctx.lineTo(580, 440); ctx.quadraticCurveTo(590, 462, 584, 486); ctx.closePath();
  for (let i = 0; i <= 48; i++) { const a = (i / 48) * TAU, rr = 1 + 0.1 * Math.sin(a * 6) + 0.05 * Math.sin(a * 11 + 1); const px = 576 + Math.cos(a) * 37 * rr, py = 426 + Math.sin(a) * 25 * rr; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath();
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; leafHole(ctx, 576 + Math.cos(a) * 20, 428 + Math.sin(a) * 12, 5, a + 1.2); }
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 0.4; ctx.moveTo(576 + Math.cos(a) * 9 + 2, 428 + Math.sin(a) * 6); ctx.arc(576 + Math.cos(a) * 9, 428 + Math.sin(a) * 6, 2, 0, TAU); }
}

// ---------- Oman: eight-point stars
function star8(ctx, cx, cy, R) { const pts = []; for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8, rr = i % 2 ? R * 0.7654 : R; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } polyPath(ctx, pts); }

// ---------- US: quilt patches (patterns built lazily per light level)
const US_PATCHES = (() => { const r = rng(66), out = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) out.push({ x: 1350 + i * 30, y: 596 + j * 27.5, k: (r() * 6) | 0 }); return out; })();
const patternCache = new Map();
function quiltPatterns(ctx) {
  const key = LIGHT.map((v) => v.toFixed(2)).join();
  if (patternCache.has(key)) return patternCache.get(key);
  if (patternCache.size > 40) patternCache.clear();
  const SS = 8, T = 8; // tile is T stage units, drawn at SS x resolution
  const make = (draw) => { const c = mkCanvas(T * SS, T * SS), g = c.getContext('2d'); g.scale(SS, SS); draw(g); const p = ctx.createPattern(c, 'repeat'); if (p.setTransform) p.setTransform(new DOMMatrix().scale(1 / SS)); return p; };
  const solid = (a, dots) => make((g) => { g.fillStyle = sh(a); g.fillRect(0, 0, T, T); if (dots) { g.fillStyle = sh(dots); g.beginPath(); g.arc(2, 2, 0.9, 0, TAU); g.arc(6, 6, 0.9, 0, TAU); g.fill(); } });
  const ging = (a, b) => make((g) => { g.fillStyle = sh('#f6efdc'); g.fillRect(0, 0, T, T); g.fillStyle = sh(b, 0.55); g.fillRect(0, 0, 4, T); g.fillRect(0, 0, T, 4); g.fillStyle = sh(a); g.fillRect(0, 0, 4, 4); });
  const denim = make((g) => { g.fillStyle = sh('#3b5a86'); g.fillRect(0, 0, T, T); g.strokeStyle = sh('#5577a6'); g.lineWidth = 0.6; g.beginPath(); for (let i = -T; i < T * 2; i += 2) { g.moveTo(i, 0); g.lineTo(i + T, T); } g.stroke(); });
  const pats = [solid('#a8322a'), ging('#b23a2e', '#b23a2e'), denim, solid('#d9a43a', '#f6e7b8'), solid('#efe3c6', '#c9553f'), ging('#3b5a86', '#3b5a86')];
  const roof = make((g) => { g.fillStyle = sh('#2c3f63'); g.fillRect(0, 0, T, T); g.fillStyle = sh('#3d5683'); g.beginPath(); g.moveTo(0, 0); g.lineTo(T, 0); g.lineTo(0, T); g.fill(); });
  const out = { pats, roof }; patternCache.set(key, out); return out;
}

// ---------- Peru: woven grid (1 cell = 6 stage units), redrawn each frame into a tiny canvas
const PG = { X0: 744, Y0: 654, C: 96, R: 39, G: 6 };
let peruCanvas = null, peruImg = null;
const LLAMA = ['..##', '..#.', '####', '####', '#..#'];
function peruCell(px, py, col, row, t, warm) {
  const wn = windows.peru;
  const dx = px - wn.x, top = wn.y - wn.h / 2 + wn.w / 2;
  const inWin = Math.abs(dx) < wn.w / 2 + 6 && py < wn.y + wn.h / 2 + 8 && (py > top || Math.hypot(dx, py - top) < wn.w / 2 + 6);
  if (inWin) return null;
  const shade = row % 2 ? 0.9 : 1;
  // smoke from the hearth hole
  for (let i = 0; i < 6; i++) {
    const age = (t * 0.3 + i / 6) % 1, sx = 1012 + Math.sin(t * 0.7 + i * 2.1) * 6 + age * 40, sy = 684 - age * 130, rad = 4 + age * 14;
    if (Math.hypot(px - sx, py - sy) < rad && py < 690) return [190, 190, 205, (1 - age) * 0.55 * 255];
  }
  // thatch roof
  if (py >= 678 && py < 740 && Math.abs(px - 968) < (py - 672) * 1.6 + 16 && px > 858 && px < 1080) {
    if (py > 732) return (col % 2 ? [150, 100, 30] : [196, 140, 46]).concat(255);
    const st = (col + Math.floor(py / 6)) % 4 === 0;
    return (st ? [168, 118, 38] : [222, 168, 62]).map((v) => v * shade).concat(255);
  }
  // adobe walls with a tocapu band and a zigzag band
  if (px >= 876 && px < 1062 && py >= 738 && py < 848) {
    if (px < 882 || px >= 1056) return [120, 56, 30, 255];
    if (py >= 800 && py < 818) { const i = col % 6, j = Math.floor((py - 800) / 6), blk = Math.floor(col / 6) % 3; const dia = Math.abs(i - 2.5) + Math.abs(j - 1) < 2; return (dia ? [242, 177, 52] : blk === 0 ? [196, 40, 110] : blk === 1 ? [40, 110, 70] : [200, 56, 44]).concat(255); }
    if (py >= 744 && py < 756) return ((col + row) % 4 === 0 ? [242, 120, 40] : [178, 70, 42]).concat(255);
    return [196, 104, 62].map((v) => v * shade).concat(255);
  }
  // a llama by the field, nodding
  const lx = Math.floor((px - 1090) / 6), ly = Math.floor((py - 816) / 6) + (Math.sin(t * 1.3) > 0.6 && py < 828 ? 1 : 0);
  if (lx >= 0 && lx < 4 && ly >= 0 && ly < 5 && LLAMA[ly][lx] === '#') return ly === 0 && lx === 3 ? [60, 40, 40, 255] : [240, 232, 220, 255];
  // potato fields
  const inField = (px >= 1066 && px < 1320 && py >= 822 && py < 888 && py < 822 + (1320 - px) * 0.9) || (px >= 756 && px < 872 && py >= 840 && py < 888);
  if (inField) {
    if (row % 3 === 0) return [86, 52, 30, 255];
    const h = hash2(col, row);
    if (h > 0.86) { const on = Math.sin(t * 1.7 + h * 40) > -0.2; return on ? (h > 0.93 ? [244, 236, 250, 255] : [214, 52, 150, 255]) : [40, 120, 60, 255]; }
    return ((col + row) % 2 ? [36, 112, 56] : [52, 138, 66]).concat(255);
  }
  if (py >= 848 && py < 888 && px > 840 && px < 1080) return ((col + row) % 2 ? [104, 64, 36] : [118, 74, 42]).concat(255);
  return null;
}
function drawPeru(ctx, S) {
  if (!peruCanvas) { peruCanvas = mkCanvas(PG.C, PG.R); peruImg = peruCanvas.getContext('2d').createImageData(PG.C, PG.R); }
  const d = peruImg.data, t = S.t;
  for (let row = 0; row < PG.R; row++) for (let col = 0; col < PG.C; col++) {
    const px = PG.X0 + (col + 0.5) * PG.G, py = PG.Y0 + (row + 0.5) * PG.G, i = (row * PG.C + col) * 4;
    const c = peruCell(px, py, col, row, t, S.warm.peru);
    if (!c) { d[i + 3] = 0; continue; }
    d[i] = c[0] * LIGHT[0]; d[i + 1] = c[1] * LIGHT[1]; d[i + 2] = c[2] * LIGHT[2]; d[i + 3] = c[3];
  }
  peruCanvas.getContext('2d').putImageData(peruImg, 0, 0);
  ctx.save(); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(peruCanvas, PG.X0, PG.Y0, PG.C * PG.G, PG.R * PG.G);
  ctx.restore();
}

// ------------------------------------------------------------------ layers
function drawSky(ctx, S) {
  const { t, glow, cam } = S;
  const top = mix([5, 7, 22], [52, 86, 150], glow), mid = mix([18, 22, 58], [120, 140, 190], glow), hor = mix([56, 40, 88], [250, 176, 120], glow);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, rgba(top)); g.addColorStop(0.55, rgba(mid)); g.addColorStop(0.9, rgba(hor)); g.addColorStop(1, rgba(hor));
  ctx.fillStyle = g; ctx.fillRect(-10, -10, W + 20, H + 20);
  // sky drifts only a little with the camera (it's far away)
  const p = 0.08, z = Math.pow(cam.zoom, p);
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-(W / 2 + (cam.x - W / 2) * p), -(H / 2 + (cam.y - H / 2) * p));
  // the milky way: a faint diagonal river
  ctx.save(); ctx.translate(980, 260); ctx.rotate(-0.38);
  const mw = ctx.createRadialGradient(0, 0, 10, 0, 0, 900);
  mw.addColorStop(0, `rgba(150,140,220,${0.14 * (1 - glow)})`); mw.addColorStop(1, 'rgba(150,140,220,0)');
  ctx.scale(1, 0.16); ctx.fillStyle = mw; ctx.beginPath(); ctx.arc(0, 0, 900, 0, TAU); ctx.fill(); ctx.restore();
  // stars
  const sa = 1 - glow * 0.92, drift = t * 1.2;
  for (const s of STARS) {
    const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * s.sp + s.ph)) * (0.7 + 0.3 * noise1(t * 0.8 + s.ph * 9));
    let x = ((s.x + drift + 140) % 2200) - 140;
    ctx.fillStyle = s.warm ? `rgba(255,226,190,${tw * sa})` : `rgba(220,230,255,${tw * sa})`;
    if (s.r > 1.6) { ctx.beginPath(); ctx.arc(x, s.y, s.r * 0.6, 0, TAU); ctx.fill(); ctx.fillRect(x - s.r * 2 * tw, s.y - 0.4, s.r * 4 * tw, 0.8); ctx.fillRect(x - 0.4, s.y - s.r * 2 * tw, 0.8, s.r * 4 * tw); }
    else ctx.fillRect(x - s.r / 2, s.y - s.r / 2, s.r, s.r);
  }
  // shooting star every 17 s
  const cyc = Math.floor(t / 17), u = (t / 17 - cyc) * 17;
  if (u < 1.1 && glow < 0.7) {
    const sx = 300 + hash(cyc) * 1300, sy = 70 + hash(cyc + 9) * 200, k = u / 1.1, len = 160;
    const hx = sx + k * 420, hy = sy + k * 150;
    const sg = ctx.createLinearGradient(hx - len, hy - len * 0.36, hx, hy);
    sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(1, `rgba(255,250,235,${Math.sin(Math.PI * k) * (1 - glow)})`);
    ctx.strokeStyle = sg; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hx - len, hy - len * 0.36); ctx.lineTo(hx, hy); ctx.stroke();
  }
  // moon
  const mx = 1630 + Math.sin(t * 0.02) * 10, my = 180 - glow * 60;
  const halo = ctx.createRadialGradient(mx, my, 20, mx, my, 220);
  halo.addColorStop(0, `rgba(220,226,255,${0.32 - glow * 0.2})`); halo.addColorStop(1, 'rgba(220,226,255,0)');
  ctx.fillStyle = halo; ctx.fillRect(mx - 230, my - 230, 460, 460);
  ctx.fillStyle = `rgba(246,240,222,${1 - glow * 0.5})`; ctx.beginPath(); ctx.arc(mx, my, 34, 0, TAU); ctx.fill();
  ctx.fillStyle = `rgba(200,196,186,${0.35 - glow * 0.2})`;
  ctx.beginPath(); ctx.arc(mx - 10, my - 6, 7, 0, TAU); ctx.arc(mx + 9, my + 10, 5, 0, TAU); ctx.arc(mx + 12, my - 12, 3.5, 0, TAU); ctx.fill();
  // drifting cloud wisps
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 640 + t * (6 + i * 2)) % 2600) - 340, cy = 120 + i * 90 + Math.sin(t * 0.1 + i) * 8;
    const cg = ctx.createRadialGradient(cx, cy, 5, cx, cy, 220);
    const cc = mix([70, 70, 120], [255, 210, 190], glow);
    cg.addColorStop(0, rgba(cc, 0.18)); cg.addColorStop(1, rgba(cc, 0));
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.18); ctx.translate(-cx, -cy); ctx.fillStyle = cg; ctx.fillRect(cx - 230, cy - 230, 460, 460); ctx.restore();
  }
  ctx.restore();
}

function drawMountains(ctx, S) {
  for (const [pts, col, a] of [[MOUNT_A, [34, 40, 82], 0.9], [MOUNT_B, [24, 28, 60], 1]]) {
    ctx.beginPath(); ctx.moveTo(-200, 1000);
    for (const p of pts) ctx.lineTo(p[0], p[1]);
    ctx.lineTo(2200, 1000); ctx.closePath();
    ctx.fillStyle = rgba(mix(col, [120, 110, 140], S.glow * 0.6), a); ctx.fill();
  }
}

function drawHill(ctx, S) {
  const { t } = S;
  // a darker ridge behind, for depth
  ctx.save(); ctx.translate(960, 600); ctx.scale(1.05, 1.06); ctx.translate(-960, -612);
  ctx.beginPath(); smoothPath(ctx, HILL, false); ctx.lineTo(1900, 960); ctx.lineTo(30, 960); ctx.closePath();
  ctx.fillStyle = sh('#2c2a36'); ctx.fill(); ctx.restore();
  ctx.save();
  ctx.beginPath(); smoothPath(ctx, HILL, false); ctx.lineTo(1900, 960); ctx.lineTo(30, 960); ctx.closePath();
  const g = ctx.createLinearGradient(0, 240, 0, 940);
  g.addColorStop(0, sh('#7d6a58')); g.addColorStop(0.5, sh('#5e5044')); g.addColorStop(1, sh('#3b3330'));
  ctx.fillStyle = g; ctx.fill();
  ctx.clip();
  // side shading: the hill is round
  const sg = ctx.createLinearGradient(200, 0, 1750, 0);
  sg.addColorStop(0, 'rgba(10,10,30,0.45)'); sg.addColorStop(0.45, 'rgba(10,10,30,0)'); sg.addColorStop(1, 'rgba(10,10,30,0.4)');
  ctx.fillStyle = sg; ctx.fillRect(0, 200, W, 800);
  // painted strata and boulders
  ctx.lineCap = 'round';
  for (const s of STRATA) { ctx.strokeStyle = `rgba(20,16,24,${s.a})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.quadraticCurveTo(s.x + s.len / 2, s.y + s.bow, s.x + s.len, s.y + 4); ctx.stroke(); }
  for (const b of BOULDERS) {
    ctx.fillStyle = sh(b.sh > 0.5 ? '#8a7866' : '#6f6052'); ctx.beginPath(); ctx.ellipse(b.x, b.y, b.rx, b.ry, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.ellipse(b.x - b.rx * 0.2, b.y - b.ry * 0.35, b.rx * 0.6, b.ry * 0.35, 0, 0, TAU); ctx.fill();
  }
  // greenery patches
  ctx.fillStyle = sh('#3f5a3a', 0.55);
  for (let i = 0; i < 18; i++) { const x = 300 + hash(i * 3.1) * 1350, y = 350 + hash(i * 7.7) * 500; ctx.beginPath(); ctx.ellipse(x, y, 30 + hash(i) * 40, 10 + hash(i + 2) * 8, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
  // moonlit rim
  ctx.save(); ctx.beginPath(); smoothPath(ctx, HILL, false);
  ctx.strokeStyle = `rgba(190,205,255,${0.22 - S.glow * 0.1})`; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
  // grass tufts along the rim, swaying
  ctx.strokeStyle = sh('#5b7a4a'); ctx.lineWidth = 1.6; ctx.beginPath();
  for (const g2 of TUFTS) { const sw = Math.sin(t * 1.3 + g2.ph) * 3; for (let k = -1; k <= 1; k++) { ctx.moveTo(g2.x + k * 3, g2.y); ctx.quadraticCurveTo(g2.x + k * 4, g2.y - g2.h * 0.6, g2.x + k * 5 + sw, g2.y - g2.h); } }
  ctx.stroke();
  // stairs between homes
  for (const [x0, y0, x1, y1] of STAIRS) {
    const n = Math.max(4, Math.round(Math.abs(y1 - y0) / 9));
    ctx.strokeStyle = sh('#4a3626'); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.strokeStyle = sh('#8a6a48'); ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), y = lerp(y0, y1, i / n); ctx.moveTo(x - 8, y); ctx.lineTo(x + 8, y); }
    ctx.stroke();
    ctx.strokeStyle = sh('#6b5038'); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x0 + 8, y0 - 14); ctx.lineTo(x1 + 8, y1 - 14);
    for (let i = 0; i <= n; i += 3) { const x = lerp(x0, x1, i / n) + 8, y = lerp(y0, y1, i / n); ctx.moveTo(x, y); ctx.lineTo(x, y - 14); }
    ctx.stroke();
  }
  // terraces (stone retaining walls)
  TERRACES.forEach(([a, b, y], i) => {
    ctx.fillStyle = sh('#6c6052'); ctx.fillRect(a, y, b - a, 20);
    ctx.fillStyle = sh('#857664');
    for (const [x, yy, w] of TERRACE_STONES[i]) if (x + w < b) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, yy, w - 2, 7.5, 2.5) : ctx.rect(x, yy, w - 2, 7.5); ctx.fill(); }
    ctx.fillStyle = sh('#4f6a40'); ctx.fillRect(a - 2, y - 1, b - a + 4, 3);
  });
  // shrubs and cypresses dotted over the hill
  for (const [x, y, s, kind] of SHRUBS) {
    const sway = Math.sin(t * 0.9 + x) * 1.5 * s;
    if (kind) { ctx.fillStyle = sh('#2f4a34'); ctx.beginPath(); ctx.moveTo(x - 7 * s, y); ctx.quadraticCurveTo(x - 8 * s, y - 30 * s, x + sway, y - 52 * s); ctx.quadraticCurveTo(x + 8 * s, y - 30 * s, x + 7 * s, y); ctx.fill(); }
    else { ctx.fillStyle = sh('#3d5a3a'); ctx.beginPath(); ctx.arc(x - 8 * s + sway * 0.3, y - 6 * s, 9 * s, 0, TAU); ctx.arc(x + 7 * s + sway * 0.3, y - 7 * s, 10 * s, 0, TAU); ctx.arc(x, y - 13 * s, 10 * s, 0, TAU); ctx.fill(); ctx.fillStyle = sh('#577a4c', 0.7); ctx.beginPath(); ctx.arc(x - 2 * s, y - 16 * s, 5 * s, 0, TAU); ctx.fill(); }
  }
  // festoon lights strung along the stairs: little warm bulbs that breathe
  ctx.strokeStyle = 'rgba(30,24,20,0.6)'; ctx.lineWidth = 0.8;
  for (const [x0, y0, x1, y1] of STAIRS) {
    ctx.beginPath(); const n = 6;
    for (let i = 0; i <= n * 4; i++) { const u = i / (n * 4), sag = Math.sin(((u * n) % 1) * Math.PI) * 6; const x = lerp(x0, x1, u) + 10, y = lerp(y0, y1, u) - 22 + sag; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
  }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  STAIRS.forEach(([x0, y0, x1, y1], si) => {
    const n = 6;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, x = lerp(x0, x1, u) + 10, y = lerp(y0, y1, u) - 22 + 6;
      const a = (0.45 + 0.4 * Math.sin(t * 1.6 + si * 1.3 + i * 0.9)) * (1 - S.glow * 0.7);
      const g = ctx.createRadialGradient(x, y, 0, x, y, 9); g.addColorStop(0, `rgba(255,214,140,${a})`); g.addColorStop(1, 'rgba(255,180,90,0)');
      ctx.fillStyle = g; ctx.fillRect(x - 9, y - 9, 18, 18);
      ctx.fillStyle = `rgba(255,236,190,${a + 0.2})`; ctx.fillRect(x - 1, y - 1, 2, 2);
    }
  });
  ctx.restore();
}

function drawFrance(ctx, S) {
  const t = S.t;
  ctx.fillStyle = sh('#3a4258');
  ctx.beginPath(); ctx.rect(868, 168, 184, 132); polyPath(ctx, [[872, 170], [1048, 170], [1022, 112], [898, 112]]); ctx.rect(912, 88, 18, 26); ctx.rect(990, 92, 18, 22); ctx.fill();
  for (const b of FR) {
    ctx.fillStyle = sh(b.col); ctx.beginPath();
    for (const d of b.list) {
      const x = d.x + Math.sin(t * 1.1 + d.p) * 0.8, y = d.y + Math.cos(t * 0.8 + d.p * 1.3) * 0.6;
      ctx.moveTo(x + Math.cos(d.a) * d.l, y + Math.sin(d.a) * d.l); ctx.ellipse(x, y, d.l, d.w, d.a, 0, TAU);
    }
    ctx.fill();
  }
  // chimney pots smoke a little: blue-grey dabs rising
  for (let i = 0; i < 5; i++) { const age = (t * 0.22 + i / 5) % 1, x = 999 + age * 26 + Math.sin(t + i) * 3, y = 88 - age * 70; ctx.fillStyle = `rgba(170,180,210,${(1 - age) * 0.35})`; ctx.beginPath(); ctx.ellipse(x, y, 4 + age * 9, 2.5 + age * 5, -0.3, 0, TAU); ctx.fill(); }
  // a Montmartre street lamp, its light made of dabs
  const fl = 0.85 + 0.15 * noise1(t * 4.3);
  ctx.strokeStyle = sh('#1d2230'); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(1090, 300); ctx.lineTo(1090, 252); ctx.stroke();
  ctx.fillStyle = sh('#1d2230'); ctx.fillRect(1083, 240, 14, 12);
  for (let i = 0; i < 18; i++) { const a = hash(i) * TAU, rr = 6 + hash(i + 50) * 26, pulse = 0.5 + 0.5 * Math.sin(t * 2 + i); ctx.fillStyle = `rgba(255,${200 + (hash(i + 9) * 40) | 0},120,${(0.25 + 0.3 * pulse) * fl * (1 - rr / 40)})`; ctx.beginPath(); ctx.ellipse(1090 + Math.cos(a) * rr, 246 + Math.sin(a) * rr * 0.8, 4, 2, a, 0, TAU); ctx.fill(); }
}

function drawBillboard(ctx, S) {
  const t = S.t, b = S.billboard;
  ctx.strokeStyle = sh('#2a2c36'); ctx.lineWidth = 3; ctx.beginPath();
  for (const lx of [1222, 1270, 1318]) { ctx.moveTo(lx, 205); ctx.lineTo(lx, 230); }
  ctx.moveTo(1222, 230); ctx.lineTo(1270, 207); ctx.lineTo(1318, 230); ctx.stroke();
  ctx.fillStyle = sh('#1a1d28'); ctx.fillRect(1196, 134, 152, 74);
  ctx.fillStyle = '#05070d'; ctx.fillRect(1202, 140, 140, 62);
  const fl = b * (0.75 + 0.25 * noise1(t * 9)) * (noise1(t * 3.3) > 0.12 ? 1 : 0.4);
  if (fl > 0.01) {
    const g = ctx.createLinearGradient(1202, 140, 1342, 202);
    g.addColorStop(0, `rgba(60,90,255,${fl})`); g.addColorStop(1, `rgba(150,60,230,${fl})`);
    ctx.fillStyle = g; ctx.fillRect(1202, 140, 140, 62);
    ctx.fillStyle = `rgba(0,0,0,${0.25 * fl})`; for (let y = 140; y < 202; y += 3) ctx.fillRect(1202, y + ((t * 20) % 3), 140, 1);
    for (let i = 0; i < 4; i++) { const ph = (t * 0.5 + i / 4) % 1; ctx.fillStyle = `rgba(255,80,110,${fl * Math.sin(Math.PI * ph)})`; ctx.beginPath(); ctx.arc(1214 + hash(i + Math.floor(t * 0.5 + i / 4)) * 116, 150 + hash(i * 3 + Math.floor(t * 0.5)) * 42, 3, 0, TAU); ctx.fill(); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const sp = ctx.createRadialGradient(1272, 172, 10, 1272, 172, 160); sp.addColorStop(0, `rgba(80,100,255,${0.25 * fl})`); sp.addColorStop(1, 'rgba(80,100,255,0)');
    ctx.fillStyle = sp; ctx.fillRect(1110, 10, 330, 330); ctx.restore();
  }
  // a little bulb row on top
  for (let i = 0; i < 7; i++) { ctx.fillStyle = `rgba(255,230,170,${0.15 + 0.35 * (0.5 + 0.5 * Math.sin(t * 3 - i))})`; ctx.beginPath(); ctx.arc(1206 + i * 22, 131, 2, 0, TAU); ctx.fill(); }
}

function drawKorea(ctx, S) {
  const t = S.t;
  for (const L of KO) {
    const sway = Math.sin(t * 0.35 + L.d * 4) * 2.2 * (1.1 - L.d);
    ctx.save(); ctx.translate(sway, 0);
    const path = () => { ctx.beginPath(); ctx.moveTo(L.x0, 434); for (const p of L.edge) ctx.lineTo(p[0], p[1]); ctx.lineTo(L.x1, 434); ctx.closePath(); };
    ctx.save(); ctx.translate(4, 4); path(); ctx.fillStyle = 'rgba(30,20,50,0.28)'; ctx.fill(); ctx.restore();
    path(); const g = ctx.createLinearGradient(0, L.y0, 0, 434); g.addColorStop(0, sh(L.col)); g.addColorStop(1, sh(mix(hex(L.col), [120, 110, 150], 0.25)));
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); path(); ctx.clip();
    ctx.strokeStyle = 'rgba(90,70,110,0.16)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let y = L.y0 + 10; y < 434; y += 8) { ctx.moveTo(L.x0, y); ctx.lineTo(L.x1, y); }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 0.7; ctx.beginPath();
    for (const f of L.fibers) { ctx.moveTo(f[0], f[1]); ctx.quadraticCurveTo((f[0] + f[2]) / 2 + 3, (f[1] + f[3]) / 2 - 2, f[2], f[3]); }
    ctx.stroke(); ctx.restore();
    ctx.restore();
  }
  // balcony ledge under the window
  ctx.fillStyle = sh('#fffaf0'); ctx.fillRect(1164, 384, 72, 5);
  ctx.strokeStyle = sh('#bfb3d0'); ctx.lineWidth = 1; ctx.beginPath(); for (let x = 1166; x <= 1234; x += 6) { ctx.moveTo(x, 389); ctx.lineTo(x, 400); } ctx.moveTo(1164, 400); ctx.lineTo(1236, 400); ctx.stroke();
  // minhwa pine: curving trunk, flat layered needle clouds outlined in ink
  ctx.save(); ctx.translate(1112, 434); ctx.rotate(Math.sin(t * 0.6) * 0.015);
  ctx.strokeStyle = sh('#6b4a3a'); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-12, -30, 18, -50, 2, -90); ctx.stroke();
  for (const [cx, cy, rx] of [[-14, -60, 22], [16, -78, 20], [0, -98, 18], [-20, -88, 13]]) {
    ctx.fillStyle = sh('#4f8a6a'); ctx.beginPath(); ctx.ellipse(cx, cy, rx, rx * 0.38, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = sh('#2c4a3a'); ctx.lineWidth = 1.2; ctx.stroke();
    ctx.beginPath(); for (let k = -2; k <= 2; k++) { ctx.moveTo(cx + k * rx * 0.3, cy + rx * 0.2); ctx.lineTo(cx + k * rx * 0.35, cy - rx * 0.25); } ctx.stroke();
  }
  ctx.restore();
  // lucky clouds (minhwa), drifting
  for (let i = 0; i < 2; i++) {
    const cx = 1300 + i * 40 + Math.sin(t * 0.25 + i * 2) * 22, cy = 262 + i * 46;
    ctx.fillStyle = sh(i ? '#f3e6f2' : '#e6f0f7', 0.9); ctx.strokeStyle = sh('#a89cc0'); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(cx, cy, 10, 0, TAU); ctx.arc(cx + 14, cy + 3, 8, 0, TAU); ctx.arc(cx - 13, cy + 4, 7, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 1.5); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + 14, cy + 3, 3.5, Math.PI, Math.PI * 2.6); ctx.stroke();
  }
}

function drawIsrael(ctx, S) {
  const t = S.t, w = S.warm.israel;
  const back = mix([22, 34, 84], [255, 186, 90], w * 0.85);
  const fl = 0.9 + 0.1 * noise1(t * 3.3);
  // the deep backing seen through the cut-outs: blue, turning candle-gold
  ctx.fillStyle = rgba(mix(shc(back), back, 0.5 * w), 1);
  ctx.beginPath(); ctx.rect(626, 382, 172, 102); ctx.rect(672, 368, 80, 16); ctx.moveTo(752, 372); ctx.arc(712, 372, 40, 0, Math.PI, true); ctx.closePath(); ctx.moveTo(606, 428); ctx.ellipse(576, 428, 30, 20, 0, 0, TAU); ctx.fill();
  if (w > 0.02) { ctx.fillStyle = `rgba(255,200,110,${0.35 * w * fl})`; ctx.fill(); }
  // paper shadow, then paper (even-odd fills the holes)
  ctx.save(); ctx.translate(3, 4); ctx.beginPath(); israelPaper(ctx); olivePaper(ctx); ctx.fillStyle = 'rgba(5,8,24,0.45)'; ctx.fill('evenodd'); ctx.restore();
  ctx.beginPath(); israelPaper(ctx);
  ctx.fillStyle = sh('#f0d79a'); ctx.fill('evenodd');
  ctx.save(); ctx.translate(576, 486); ctx.rotate(Math.sin(t * 0.8) * 0.02); ctx.translate(-576, -486);
  ctx.fillStyle = sh('#d9c27e');
  ctx.beginPath(); olivePaper(ctx); ctx.fill('evenodd'); ctx.restore();
}

function drawJapan(ctx, S) {
  const t = S.t, w = S.warm.japan;
  // paper walls
  ctx.fillStyle = sh('#ece2cb'); ctx.fillRect(1162, 472, 200, 96);
  // roof: ink wash body
  const rg = ctx.createLinearGradient(0, 424, 0, 472);
  rg.addColorStop(0, sh('#3d3832')); rg.addColorStop(1, sh('#1b1814'));
  ctx.fillStyle = rg; ctx.beginPath();
  ctx.moveTo(1118, 460); ctx.quadraticCurveTo(1150, 470, 1180, 471); ctx.lineTo(1350, 471); ctx.quadraticCurveTo(1380, 470, 1406, 458);
  ctx.quadraticCurveTo(1360, 448, 1336, 428); ctx.lineTo(1188, 428); ctx.quadraticCurveTo(1164, 448, 1118, 460); ctx.fill();
  for (const s of JP.strokes) { ctx.fillStyle = sh(s.col, s.a); ctx.beginPath(); polyPath(ctx, s.poly); ctx.fill(); }
  // paper grain
  for (const g of JP.grain) { ctx.fillStyle = `rgba(80,70,50,${0.05 + g[2] * 0.08})`; ctx.fillRect(g[0], g[1], 1.4, 1.4); }
  // the boulder with a kintsugi seam: gold glows brighter when the window is warm
  ctx.fillStyle = sh('#6b665e'); ctx.beginPath(); ctx.ellipse(1120, 562, 22, 16, -0.2, 0, TAU); ctx.fill();
  ctx.fillStyle = sh('#2a2622', 0.5); ctx.beginPath(); ctx.ellipse(1124, 568, 18, 9, -0.2, 0, TAU); ctx.fill();
  const kg = 0.55 + 0.45 * w + 0.1 * Math.sin(t * 2);
  ctx.strokeStyle = `rgba(242,196,86,${kg})`; ctx.lineWidth = 1.8; ctx.beginPath(); polyPath(ctx, JP.crack); ctx.stroke();
  // pine branch, swaying
  ctx.save(); ctx.translate(1080, 470); ctx.rotate(Math.sin(t * 0.55) * 0.012); ctx.translate(-1080, -470);
  for (const s of JP.branch) { ctx.fillStyle = sh(s.col, s.a); ctx.beginPath(); polyPath(ctx, s.poly); ctx.fill(); }
  ctx.restore();
  // a stone lantern (toro), its flame breathing
  ctx.fillStyle = sh('#5a564e'); ctx.fillRect(1378, 548, 4, 18); ctx.fillRect(1372, 538, 16, 4); ctx.fillRect(1374, 542, 12, 7);
  ctx.beginPath(); ctx.moveTo(1368, 538); ctx.lineTo(1380, 530); ctx.lineTo(1392, 538); ctx.fill();
  ctx.fillStyle = `rgba(255,190,100,${0.6 + 0.3 * noise1(t * 5)})`; ctx.fillRect(1377, 543, 6, 5);
  // ink mist drifting along the base
  for (let i = 0; i < 3; i++) {
    const mx = 1150 + ((t * 8 + i * 90) % 280), my = 574 + i * 4;
    const mg = ctx.createRadialGradient(mx, my, 2, mx, my, 60); mg.addColorStop(0, sh('#d8d4cc', 0.22)); mg.addColorStop(1, sh('#d8d4cc', 0));
    ctx.save(); ctx.translate(mx, my); ctx.scale(1, 0.25); ctx.translate(-mx, -my); ctx.fillStyle = mg; ctx.fillRect(mx - 60, my - 60, 120, 120); ctx.restore();
  }
}

function drawOman(ctx, S) {
  const t = S.t;
  // the small cube beside, then the main house; stone with block lines and stepped merlons
  const block = (x0, y0, x1, y1, col) => {
    ctx.fillStyle = sh(col); ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.beginPath(); for (let x = x0; x < x1 - 4; x += 16) { ctx.rect(x + 2, y0 - 10, 8, 10); ctx.rect(x + 4, y0 - 14, 4, 4); } ctx.fill();
    ctx.strokeStyle = sh('#8a6c44', 0.45); ctx.lineWidth = 1; ctx.beginPath();
    for (let y = y0 + 9, r = 0; y < y1; y += 9, r++) { ctx.moveTo(x0, y); ctx.lineTo(x1, y); for (let x = x0 + (r % 2) * 9; x < x1; x += 18) { ctx.moveTo(x, y - 9); ctx.lineTo(x, y); } }
    ctx.stroke();
  };
  block(482, 584, 532, 648, '#b8956a');
  block(530, 530, 702, 648, '#c9a877');
  // frieze of little stars
  ctx.fillStyle = sh('#2b2d6e'); ctx.fillRect(536, 534, 160, 10);
  ctx.fillStyle = sh('#e4e8ee'); ctx.beginPath(); for (let x = 544; x < 696; x += 12) star8(ctx, x, 539, 3.6); ctx.fill();
  // geometric panel: eight-point star tessellation, a light sweeping across it
  ctx.save(); ctx.beginPath(); ctx.rect(650, 552, 46, 86); ctx.clip();
  ctx.fillStyle = sh('#262866'); ctx.fillRect(650, 552, 46, 86);
  ctx.strokeStyle = sh('#d8dde6'); ctx.lineWidth = 1.1; ctx.fillStyle = sh('#3b3f8f');
  ctx.beginPath(); for (let y = 552; y < 650; y += 15) for (let x = 650; x < 700; x += 15) star8(ctx, x + 7.5, y + 7.5, 6.5); ctx.fill(); ctx.stroke();
  ctx.beginPath(); for (let y = 552; y < 650; y += 15) for (let x = 650; x < 700; x += 15) { ctx.moveTo(x, y - 3); ctx.lineTo(x + 3, y); ctx.lineTo(x, y + 3); ctx.lineTo(x - 3, y); ctx.closePath(); } ctx.stroke();
  const sw = 552 + ((t * 30) % 180) - 40; const lg = ctx.createLinearGradient(650, sw - 30, 696, sw + 30);
  lg.addColorStop(0, 'rgba(220,230,255,0)'); lg.addColorStop(0.5, 'rgba(220,230,255,0.28)'); lg.addColorStop(1, 'rgba(220,230,255,0)');
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg; ctx.fillRect(650, 552, 46, 86); ctx.restore();
  ctx.strokeStyle = sh('#e4e8ee', 0.8); ctx.lineWidth = 1.5; ctx.strokeRect(650, 552, 46, 86);
  // the falaj: a silver water channel along the terrace, water running
  ctx.fillStyle = sh('#7c6a52'); ctx.fillRect(468, 650, 304, 12);
  const wg = ctx.createLinearGradient(0, 652, 0, 660); wg.addColorStop(0, sh('#b8c8e0')); wg.addColorStop(1, sh('#6c82a8'));
  ctx.fillStyle = wg; ctx.fillRect(470, 652, 300, 7);
  ctx.strokeStyle = 'rgba(240,248,255,0.8)'; ctx.lineWidth = 1.2; ctx.beginPath();
  for (let i = 0; i < 16; i++) { const x = 470 + ((t * 38 + i * 19.7) % 296), y = 654 + (i % 3) * 1.8; ctx.moveTo(x, y); ctx.lineTo(x + 5 + (i % 4), y); }
  ctx.stroke();
  // a date palm, swaying
  palm(ctx, 744, 650, 1.0, t * 0.9 + 1, '#5a4a32', '#3e6a3e');
}

function palm(ctx, x, y, s, ph, trunk, leaf) {
  const sway = Math.sin(ph) * 6 * s;
  ctx.strokeStyle = sh(trunk); ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 6 * s, y - 40 * s, x + sway, y - 82 * s); ctx.stroke();
  ctx.fillStyle = sh(leaf);
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.5 + Math.sin(ph * 1.3 + i) * 0.06, L = (34 + (i % 2) * 8) * s, tx = x + sway, ty = y - 82 * s;
    const ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * 0.6 + L * 0.35;
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo((tx + ex) / 2 - Math.sin(a) * 8 * s, (ty + ey) / 2 - 10 * s, ex, ey); ctx.quadraticCurveTo((tx + ex) / 2, (ty + ey) / 2 - 2 * s, tx, ty); ctx.fill();
  }
}

function drawUS(ctx, S) {
  const t = S.t, P = quiltPatterns(ctx), w = S.warm.us;
  // chimney
  ctx.fillStyle = sh('#a8322a'); ctx.fillRect(1484, 552, 16, 36);
  // body patches
  for (const p of US_PATCHES) { ctx.fillStyle = P.pats[p.k]; ctx.fillRect(p.x, p.y, 30, 27.5); }
  ctx.save(); ctx.setLineDash([3, 2.5]); ctx.strokeStyle = sh('#f6ead0', 0.85); ctx.lineWidth = 0.9; ctx.beginPath();
  for (const p of US_PATCHES) ctx.rect(p.x + 2, p.y + 2, 26, 23.5);
  ctx.stroke(); ctx.restore();
  // gable roof: half-square-triangle patchwork with a cream binding
  ctx.beginPath(); ctx.moveTo(1336, 600); ctx.lineTo(1440, 546); ctx.lineTo(1544, 600); ctx.closePath();
  ctx.fillStyle = P.roof; ctx.fill();
  ctx.strokeStyle = sh('#efe3c6'); ctx.lineWidth = 4; ctx.stroke();
  ctx.save(); ctx.setLineDash([3, 2.5]); ctx.strokeStyle = sh('#b23a2e'); ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.moveTo(1346, 594); ctx.lineTo(1440, 552); ctx.lineTo(1534, 594); ctx.stroke(); ctx.restore();
  // porch with its light
  ctx.fillStyle = sh('#d9a43a'); ctx.beginPath(); ctx.moveTo(1530, 640); ctx.lineTo(1596, 650); ctx.lineTo(1596, 656); ctx.lineTo(1530, 648); ctx.fill();
  ctx.fillStyle = sh('#efe3c6'); ctx.fillRect(1560, 652, 3, 54); ctx.fillRect(1592, 656, 3, 50); ctx.fillRect(1528, 700, 70, 6);
  ctx.strokeStyle = sh('#efe3c6'); ctx.lineWidth = 1; ctx.beginPath(); for (let x = 1532; x < 1596; x += 6) { ctx.moveTo(x, 686); ctx.lineTo(x, 700); } ctx.moveTo(1530, 686); ctx.lineTo(1596, 686); ctx.stroke();
  const pl = (0.55 + 0.45 * w) * (0.85 + 0.15 * noise1(t * 6.1));
  const pg = ctx.createRadialGradient(1546, 664, 1, 1546, 664, 40); pg.addColorStop(0, `rgba(255,214,140,${0.7 * pl})`); pg.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = pg; ctx.fillRect(1506, 624, 80, 80); ctx.restore();
  ctx.fillStyle = `rgba(255,230,170,${0.5 + 0.5 * pl})`; ctx.beginPath(); ctx.arc(1546, 662, 3, 0, TAU); ctx.fill();
  // a bare apple tree, appliqued, a last apple or two
  ctx.save(); ctx.translate(1628, 712); ctx.rotate(Math.sin(t * 0.7) * 0.02);
  ctx.strokeStyle = sh('#6b4a30'); ctx.lineCap = 'round';
  const br = [[0, 0, 0, -40, 7], [0, -30, -22, -56, 4], [0, -36, 20, -62, 4], [-12, -44, -16, -70, 2.5], [10, -48, 28, -74, 2.5], [0, -40, 2, -78, 3]];
  for (const [a, b, c, d, lw] of br) { ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); }
  ctx.fillStyle = sh('#c9382c'); ctx.beginPath(); ctx.arc(-18, -60, 3.2, 0, TAU); ctx.arc(24, -66, 3, 0, TAU); ctx.fill();
  ctx.restore();
}

function drawBrazil(ctx, S) {
  const t = S.t;
  const box = (x, y, w, h, col, side) => { ctx.fillStyle = sh(col); ctx.fillRect(x, y, w, h); ctx.fillStyle = sh(side); ctx.fillRect(x + w - 8, y, 8, h); };
  box(362, 676, 64, 72, '#ef5b8c', '#c9406f');
  box(424, 634, 84, 114, '#f7c531', '#d9a21b');
  box(506, 660, 62, 88, '#2fa65a', '#1f8445');
  ctx.fillStyle = sh('#2e6fdc'); ctx.fillRect(356, 668, 76, 9);
  ctx.fillStyle = sh('#e0603c'); ctx.fillRect(500, 652, 74, 9);
  ctx.fillStyle = sh('#ffffff'); ctx.fillRect(418, 628, 96, 7);
  // water tank on the roof
  ctx.fillStyle = sh('#2e6fdc'); ctx.fillRect(470, 606, 26, 22); ctx.beginPath(); ctx.ellipse(483, 606, 13, 4, 0, 0, TAU); ctx.fill();
  // big flat sun-circle accent on the green block
  ctx.fillStyle = sh('#f7c531'); ctx.beginPath(); ctx.arc(536, 718, 11, 0, TAU); ctx.fill();
  // Copacabana wave pavement
  ctx.save(); ctx.beginPath(); ctx.rect(330, 748, 280, 20); ctx.clip();
  ctx.fillStyle = sh('#f4efe4'); ctx.fillRect(330, 748, 280, 20);
  ctx.fillStyle = sh('#111111');
  for (const off of [0, 11]) { ctx.beginPath(); ctx.moveTo(330, 752 + off); for (let x = 330; x <= 610; x += 4) ctx.lineTo(x, 752 + off + Math.sin(x / 9) * 4); for (let x = 610; x >= 330; x -= 4) ctx.lineTo(x, 756 + off + Math.sin(x / 9 + 0.9) * 4); ctx.fill(); }
  ctx.restore();
  // clothesline with bouncing laundry
  const ax = 362, ay = 690, bx = 300, by = 704;
  ctx.strokeStyle = sh('#e8e0d0'); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo((ax + bx) / 2, ay + 10, bx, by); ctx.stroke();
  ctx.fillStyle = sh('#5a4a32'); ctx.fillRect(bx - 2, by, 3, 50);
  ['#2e6fdc', '#ffffff', '#ef5b8c', '#f7c531'].forEach((c, i) => {
    const u = (i + 0.7) / 4.6, x = lerp(ax, bx, u), y = lerp(ay, by, u) + Math.sin(Math.PI * u) * 5;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2.6 + i * 1.3) * 0.18); ctx.fillStyle = sh(c); ctx.fillRect(-5, 0, 10, 12 + (i % 2) * 4); ctx.restore();
  });
  // bunting, bouncing to a samba
  for (let i = 0; i < 8; i++) {
    const u = i / 7, x = lerp(426, 566, u), y = 640 + Math.sin(Math.PI * u) * 10 + Math.abs(Math.sin(t * 4.4 + i * 0.7)) * -2.5;
    ctx.fillStyle = sh(['#2fa65a', '#f7c531', '#2e6fdc', '#ef5b8c'][i % 4]); ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x + 4, y); ctx.lineTo(x, y + 9); ctx.fill();
  }
  palm(ctx, 334, 768, 1.15, t * 2.2, '#7a5a38', '#2fa65a');
}

function drawPorchSmoke(ctx, S, x, y, n, speed, spread) { // soft chimney smoke puffs
  for (let i = 0; i < n; i++) {
    const age = (S.t * speed + i / n) % 1, px = x + age * spread + Math.sin(S.t * 0.9 + i * 1.7) * 4, py = y - age * 90, r = 4 + age * 16;
    ctx.fillStyle = sh('#b8bccb', (1 - age) * 0.28); ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill();
  }
}

function drawBird(ctx, S) {
  const t = S.t;
  for (let b = 0; b < 2; b++) {
    const per = b ? 23 : 15, cyc = Math.floor((t + b * 7) / per), u = ((t + b * 7) / per - cyc);
    if (u > 0.6) continue;
    const k = u / 0.6, dir = hash(cyc + b * 11) > 0.5 ? 1 : -1;
    const x = dir > 0 ? lerp(-80, 2000, k) : lerp(2000, -80, k), y = 150 + hash(cyc * 3 + b) * 220 + Math.sin(k * 9) * 14;
    const flap = Math.sin(t * 9 + b) * 5;
    ctx.strokeStyle = S.glow > 0.5 ? 'rgba(40,40,60,0.8)' : 'rgba(10,12,24,0.85)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 9, y - flap); ctx.quadraticCurveTo(x - 4, y - 3, x, y); ctx.quadraticCurveTo(x + 4, y - 3, x + 9, y - flap); ctx.stroke();
  }
}

function drawFireflies(ctx, S) {
  const t = S.t;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) {
    const zone = i % 3, cx = [1180, 760, 420][zone], cy = [830, 860, 790][zone];
    const x = cx + (noise1(t * 0.2 + i * 7.3) - 0.5) * 260, y = cy + (noise1(t * 0.23 + i * 3.1) - 0.5) * 70;
    const a = Math.max(0, Math.sin(t * (1.1 + hash(i)) + i * 2)) * (1 - S.glow);
    if (a < 0.02) continue;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 7); g.addColorStop(0, `rgba(255,240,150,${0.9 * a})`); g.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 7, y - 7, 14, 14);
  }
  ctx.restore();
}

function drawSpill(ctx, S, fam, L) {
  const { x, y, h } = windows[fam];
  if (L.inten < 0.02) return;
  const R = h * 1.9, a = (0.3 + 0.25 * L.w) * L.inten * (1 - S.glow * 0.6);
  const g = ctx.createRadialGradient(x, y + h * 0.2, h * 0.2, x, y + h * 0.2, R);
  g.addColorStop(0, rgba(L.c, a)); g.addColorStop(1, rgba(L.c, 0));
  ctx.fillStyle = g; ctx.fillRect(x - R, y + h * 0.2 - R, R * 2, R * 2);
  // a beam falling down from the sill onto the ground below
  const bg = ctx.createLinearGradient(0, y + h / 2, 0, y + h / 2 + 70);
  bg.addColorStop(0, rgba(L.c, a * 0.6)); bg.addColorStop(1, rgba(L.c, 0));
  ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(x - windows[fam].w * 0.5, y + h / 2); ctx.lineTo(x + windows[fam].w * 0.5, y + h / 2); ctx.lineTo(x + windows[fam].w * 0.95, y + h / 2 + 70); ctx.lineTo(x - windows[fam].w * 0.95, y + h / 2 + 70); ctx.fill();
}

function drawWord(ctx, S, fam, L) {
  const a = smooth(0.55, 1, L.w);
  if (a < 0.01) return;
  const { x, y, h } = windows[fam], W0 = WORDS[fam], t = S.t;
  const bob = Math.sin(t * 1.4 + FSEED[fam]) * 2, rise = (1 - a) * 10;
  ctx.save();
  ctx.font = W0.font.replace('SIZE', W0.size);
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  const wy = y - h / 2 - 20 + bob + rise;
  ctx.translate(x, wy); ctx.scale(0.86 + 0.14 * a, 0.86 + 0.14 * a);
  ctx.globalAlpha = a;
  ctx.shadowColor = 'rgba(255,180,70,0.95)'; ctx.shadowBlur = 18 + 8 * Math.sin(t * 2 + FSEED[fam]);
  ctx.fillStyle = 'rgba(255,214,130,0.9)'; ctx.fillText(W0.text, 0, 0);
  ctx.shadowBlur = 4; ctx.fillStyle = '#fff6dc'; ctx.fillText(W0.text, 0, 0);
  ctx.restore();
}

function drawSparks(ctx, S, fam, L) {
  if (L.trans < 0.05 || L.inten < 0.05) return;
  const { x, y, w, h } = windows[fam];
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 16; i++) {
    const u = (S.t * 0.7 + hash(i + FSEED[fam] * 20)) % 1;
    const px = x + (hash(i * 3.3 + FSEED[fam]) - 0.5) * w * 1.6 + Math.sin(S.t * 3 + i) * 4, py = y + h * 0.3 - u * h * 1.4;
    ctx.fillStyle = rgba(mix(L.c, [255, 250, 220], 0.5), L.trans * (1 - u) * 0.9);
    ctx.beginPath(); ctx.arc(px, py, 1.6 + (1 - u) * 1.4, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function drawProscenium(ctx, S) {
  const t = S.t;
  // the stage floor: boards running off toward the wings
  const fg = ctx.createLinearGradient(0, 900, 0, 1100);
  fg.addColorStop(0, sh('#3a2a20')); fg.addColorStop(1, sh('#1c140f'));
  ctx.fillStyle = fg; ctx.fillRect(-200, 902, W + 400, 260);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1; ctx.beginPath();
  for (let i = 0, y = 910; i < 12; i++, y += 8 + i * 3) { ctx.moveTo(-200, y); ctx.lineTo(W + 200, y); }
  ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(-200, 902, W + 400, 4);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const f of FAMILIES) {
    const L = S.L[f], wn = windows[f]; if (L.inten < 0.05) continue;
    const x = wn.x + (wn.x - 960) * 0.08, a = 0.09 * L.inten * (1 - S.glow * 0.7);
    const g = ctx.createRadialGradient(x, 0, 0, x, 0, wn.w * 0.6); g.addColorStop(0, rgba(L.c, a)); g.addColorStop(1, rgba(L.c, 0));
    ctx.save(); ctx.translate(x, 912); ctx.scale(1, 2.4); ctx.translate(-x, 0); ctx.fillStyle = g; ctx.fillRect(x - wn.w * 0.6, 0, wn.w * 1.2, wn.w * 0.6); ctx.restore();
  }
  ctx.restore();
  // footlights along the lip, glowing up onto the set
  const fl = ctx.createLinearGradient(0, 1060, 0, 760);
  fl.addColorStop(0, 'rgba(255,170,90,0.20)'); fl.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = fl; ctx.fillRect(-200, 760, W + 400, 330);
  for (let i = 0; i < 13; i++) { const x = 120 + i * 140, a = 0.5 + 0.12 * Math.sin(t * 1.7 + i); const g = ctx.createRadialGradient(x, 1062, 1, x, 1062, 36); g.addColorStop(0, `rgba(255,214,150,${a})`); g.addColorStop(1, 'rgba(255,170,90,0)'); ctx.fillStyle = g; ctx.fillRect(x - 36, 1026, 72, 72); }
  ctx.restore();
  ctx.fillStyle = 'rgba(8,5,5,0.9)'; ctx.fillRect(-200, 1068, W + 400, 200);
  ctx.strokeStyle = 'rgba(214,170,90,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-200, 1068); ctx.lineTo(W + 200, 1068); ctx.stroke();
  // curtains at the sides, a valance on top: dark velvet, a faint gold edge
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? -120 : W - 46, x1 = side < 0 ? 46 : W + 120;
    const cg = ctx.createLinearGradient(x0, 0, x1, 0);
    for (let i = 0; i <= 8; i++) cg.addColorStop(i / 8, i % 2 ? 'rgba(70,8,16,1)' : 'rgba(30,3,8,1)');
    ctx.fillStyle = cg; ctx.beginPath();
    const edge = side < 0 ? x1 + Math.sin(t * 0.5) * 3 : x0 + Math.sin(t * 0.5 + 1) * 3;
    ctx.moveTo(side < 0 ? x0 : x1, -100); ctx.lineTo(edge, -100); ctx.quadraticCurveTo(edge + side * -10, 500, edge + side * 6, 1080); ctx.lineTo(side < 0 ? x0 : x1, 1080); ctx.fill();
    ctx.strokeStyle = 'rgba(214,170,90,0.28)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(edge, -100); ctx.quadraticCurveTo(edge + side * -10, 500, edge + side * 6, 1080); ctx.stroke();
  }
  const vg = ctx.createLinearGradient(0, -40, 0, 50);
  vg.addColorStop(0, 'rgba(40,4,10,1)'); vg.addColorStop(1, 'rgba(70,8,16,1)');
  ctx.fillStyle = vg; ctx.beginPath(); ctx.moveTo(-200, -100); ctx.lineTo(W + 200, -100); ctx.lineTo(W + 200, 30);
  for (let x = W + 200; x > -200; x -= 120) ctx.quadraticCurveTo(x - 60, 58 + Math.sin(t * 0.6 + x) * 1.5, x - 120, 30);
  ctx.fill();
  ctx.strokeStyle = 'rgba(214,170,90,0.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-200, 30);
  for (let x = -200; x < W + 200; x += 120) ctx.quadraticCurveTo(x + 60, 58 + Math.sin(t * 0.6 + x + 120) * 1.5, x + 120, 30);
  ctx.stroke();
  // a gold centre crest, barely there
  ctx.fillStyle = 'rgba(214,170,90,0.35)'; star8(ctx, 960, 18, 10); ctx.fill();
}

function drawSpots(ctx, S) { // two slow follow-spots through the haze
  const t = S.t;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 2; i++) {
    const ox = i ? 1700 : 220, tx = 960 + Math.sin(t * 0.13 + i * 2.4) * 520, ty = 640;
    const ang = Math.atan2(ty + 200, tx - ox), spread = 0.09;
    const g = ctx.createLinearGradient(ox, -100, tx, ty);
    g.addColorStop(0, `rgba(190,200,255,${0.07 * (1 - S.glow)})`); g.addColorStop(1, 'rgba(190,200,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ox, -100);
    const L = 1300; ctx.lineTo(ox + Math.cos(ang - spread) * L, -100 + Math.sin(ang - spread) * L); ctx.lineTo(ox + Math.cos(ang + spread) * L, -100 + Math.sin(ang + spread) * L); ctx.fill();
  }
  ctx.restore();
}

function withLayer(ctx, cam, p, fn) {
  ctx.save();
  const z = Math.pow(cam.zoom, p);
  ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-(W / 2 + (cam.x - W / 2) * p), -(H / 2 + (cam.y - H / 2) * p));
  fn(z);
  ctx.restore();
}

const BOXES = { // world bboxes for culling [x0,y0,x1,y1]
  france: [780, 20, 1140, 320], billboard: [1100, 0, 1450, 240], korea: [1060, 200, 1370, 440], israel: [540, 300, 820, 500],
  japan: [1070, 380, 1420, 600], oman: [460, 500, 790, 670], us: [1320, 520, 1680, 720], brazil: [280, 590, 620, 780], peru: [740, 650, 1320, 890],
};
const visible = (V, b) => b[2] > V[0] && b[0] < V[2] && b[3] > V[1] && b[1] < V[3];

// ------------------------------------------------------------------ public: the wall
export function drawWall(ctx, opts = {}) {
  const st = stateFor(ctx);
  const t = opts.t ?? 0, glow = clamp(opts.glow ?? 0);
  const c = opts.camera || {}, cam = { x: c.x ?? W / 2, y: c.y ?? H / 2, zoom: Math.max(0.2, c.zoom ?? 1) };
  const warm = smoothWarm(st, opts.warm, t, opts.smooth !== false);
  const dark = {}; for (const f of FAMILIES) dark[f] = famValue(opts.dark, f, 0);
  st.last = { t, warm: opts.warm, glow, dark: opts.dark, billboard: opts.billboard, smooth: opts.smooth };
  setLight(glow);
  const V = [cam.x - W / 2 / cam.zoom - 20, cam.y - H / 2 / cam.zoom - 20, cam.x + W / 2 / cam.zoom + 20, cam.y + H / 2 / cam.zoom + 20];
  const S = { t, glow, warm, dark, cam, billboard: clamp(opts.billboard ?? 0.25), skip: opts._skip, V };
  const L = {}; for (const f of FAMILIES) L[f] = lightOf(f, S);
  S.L = L;

  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  drawSky(ctx, S);
  withLayer(ctx, cam, 0.45, () => drawMountains(ctx, S));
  withLayer(ctx, cam, 1, () => {
    drawHill(ctx, S);
    drawSpots(ctx, S);
    if (visible(V, BOXES.france)) drawFrance(ctx, S);
    if (visible(V, BOXES.billboard)) drawBillboard(ctx, S);
    if (visible(V, BOXES.korea)) drawKorea(ctx, S);
    if (visible(V, BOXES.israel)) drawIsrael(ctx, S);
    if (visible(V, BOXES.japan)) drawJapan(ctx, S);
    if (visible(V, BOXES.oman)) drawOman(ctx, S);
    if (visible(V, BOXES.us)) { drawUS(ctx, S); drawPorchSmoke(ctx, S, 1492, 550, 8, 0.18, 30); }
    if (visible(V, BOXES.brazil)) drawBrazil(ctx, S);
    if (visible(V, BOXES.peru)) drawPeru(ctx, S);
    drawFireflies(ctx, S);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const f of FAMILIES) drawSpill(ctx, S, f, L[f]);
    ctx.restore();
    for (const f of FAMILIES) {
      if (f === S.skip) continue;
      const wn = windows[f];
      if (!visible(V, [wn.x - wn.w * 1.2, wn.y - wn.h, wn.x + wn.w * 1.2, wn.y + wn.h])) continue;
      drawGlass(ctx, f, S, L[f]); drawPanes(ctx, f, S, L[f], 0); drawFrame(ctx, f, S);
    }
    for (const f of FAMILIES) { drawWord(ctx, S, f, L[f]); drawSparks(ctx, S, f, L[f]); }
    drawBird(ctx, S);
  });
  withLayer(ctx, cam, 1.12, () => drawProscenium(ctx, S));
  if (opts._vignette !== false) drawVignette(ctx, 1);
  ctx.restore();
  return S;
}
function drawVignette(ctx, a) {
  if (a <= 0) return;
  const vg = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.35, W / 2, H * 0.5, H * 1.05);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,8,${0.55 * a})`);
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}

// ------------------------------------------------------------------ public: the flight into a window
// the zoom at which the window's inner opening covers the whole frame (with a margin)
const INSIDE_ZOOM = {};
for (const f of FAMILIES) {
  const { w, h } = windows[f], inset = w * (FRAME[f].lw / 2) * 0 + 1, r = w / 2 - inset, cy = -h / 2 + w / 2, hb = h / 2 - inset;
  let z = 2;
  for (; z < 200; z += 0.25) {
    const a = (W / 2) * 1.12 / z, b = (H / 2) * 1.12 / z;
    const okTop = -b >= cy || a * a + (-b - cy) * (-b - cy) <= r * r;
    if (okTop && b <= hb && a <= r) break;
  }
  INSIDE_ZOOM[f] = z;
}
export function windowCamera(fam, k) {
  const wn = windows[fam], e = easeIO(clamp(k)), Z = INSIDE_ZOOM[fam];
  const z = Math.pow(Z, e);
  const sx = lerp(wn.x, W / 2, e), sy = lerp(wn.y, H / 2, e); // where the window sits on screen
  return { x: wn.x - (sx - W / 2) / z, y: wn.y - (sy - H / 2) / z, zoom: z, e, sx, sy };
}

export function windowShot(ctx, fam, k, drawInside, wallOpts) {
  const st = stateFor(ctx);
  const o = { ...st.last, ...(wallOpts || {}) };
  if (o.t == null) o.t = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
  k = clamp(k);
  if (k >= 1) { // fully inside: keep the wall's clock and smoothing running, then the scene owns the frame
    smoothWarm(st, o.warm, o.t, o.smooth !== false); st.last = { ...st.last, ...o };
    if (drawInside) drawInside(ctx);
    return;
  }
  const C = windowCamera(fam, k);
  const S = drawWall(ctx, { ...o, camera: C, _skip: fam, _vignette: false });
  const wn = windows[fam], L = S.L[fam], e = C.e;
  const reveal = smooth(0.06, 0.55, e), open = smooth(0.2, 0.72, e);
  // the opening on screen
  const ox = C.sx, oy = C.sy, ow = wn.w * C.zoom, oh = wn.h * C.zoom;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  ctx.beginPath(); archPath(ctx, ox, oy, ow, oh); ctx.clip();
  if (drawInside && reveal > 0.001) {
    ctx.save();
    const si = lerp(0.55, 1, e);
    ctx.translate(ox, oy); ctx.scale(si, si); ctx.translate(-W / 2, -H / 2);
    drawInside(ctx);
    ctx.restore();
  }
  ctx.restore();
  // glass light over the inside, fading as we pass through; then the casements and the frame (camera space)
  withLayer(ctx, C, 1, () => {
    setLight(o.glow ?? 0);
    ctx.save(); ctx.globalAlpha = 1 - reveal; drawGlass(ctx, fam, S, L); ctx.restore();
    if (reveal > 0) { // a tint of the window's light lingering on the glass
      ctx.save(); ctx.beginPath(); archPath(ctx, wn.x, wn.y, wn.w, wn.h); ctx.clip();
      ctx.fillStyle = rgba(L.c, 0.22 * reveal * (1 - smooth(0.5, 0.95, e)) * L.inten); ctx.fillRect(wn.x - wn.w, wn.y - wn.h, wn.w * 2, wn.h * 2);
      ctx.restore();
    }
    drawPanes(ctx, fam, S, L, open);
    drawFrame(ctx, fam, S);
  });
  drawVignette(ctx, 1 - reveal); // the wall's vignette, gone by the time we are inside
}
