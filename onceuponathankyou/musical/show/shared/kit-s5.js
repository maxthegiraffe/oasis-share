// kit-s5.js: helpers shared by scenes 13, 14 and 15 (cue timing, camera keys, flames and glows, people,
// and the cached room backgrounds each family's home is drawn in, in that family's own art style).
// Everything is a pure function of its inputs, so the scenes stay seekable.

import * as brazil from './people/brazil.js';
import * as oman from './people/oman.js';
import * as japan from './people/japan.js';
import * as peru from './people/peru.js';
import * as korea from './people/korea.js';
import * as france from './people/france.js';
import * as israel from './people/israel.js';
import * as us from './people/us.js';

export const W = 1920, H = 1080, TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const easeIO = (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const ramp = (t, a, d = 1) => smooth(a, a + d, t);
/** 0 -> 1 -> 0: rises over `up` s from a, falls over `dn` s ending at b */
export const win = (t, a, b, up = 0.6, dn = 0.6) => Math.min(smooth(a, a + up, t), 1 - smooth(b - dn, b, t));
export function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
export function noise1(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i) * (1 - u) + hash(i + 1) * u; }
export function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
}
export const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

// ------------------------------------------------------------------ cues
export function cueKit(stage) {
  const L = stage.lines;
  const test = (re, l) => (re instanceof RegExp ? re.test(l.text) : l.text.toLowerCase().includes(String(re).toLowerCase()));
  const isWho = (who, l) => !who || (Array.isArray(who) ? who.includes(l.who) : l.who === who);
  const find = (re, who, after = -1) => L.find((l) => l.t0 > after && isWho(who, l) && test(re, l)) || null;
  function wordT(line, word, frac = 0) {
    if (!line) return null;
    const i = line.text.toLowerCase().indexOf(String(word).toLowerCase());
    const k = i < 0 ? frac : (i + frac * String(word).length) / Math.max(1, line.text.length);
    return line.t0 + (line.t1 - line.t0) * k;
  }
  /** when `word` is said (first line containing it, optionally by `who` and after time `after`) */
  function when(word, who, fallback = 0, after = -1) { const l = find(word, who, after); return l ? wordT(l, word) : fallback; }
  /** {t0, t1} of the first line containing `re`, or a fallback span */
  function span(re, who, fb0 = 0, fb1 = fb0 + 3, after = -1) { const l = find(re, who, after); return l ? { t0: l.t0, t1: l.t1, line: l } : { t0: fb0, t1: fb1, line: null }; }
  return { find, wordT, when, span, lines: L };
}

// ------------------------------------------------------------------ camera
// keys [{t, x, y, z}] sorted by t; eased between keys, held outside. `drift` adds a slow breathing sway.
export function camAt(keys, t, drift = 1) {
  let c;
  if (!keys.length) c = { x: W / 2, y: H / 2, z: 1 };
  else if (t <= keys[0].t) c = { ...keys[0] };
  else if (t >= keys[keys.length - 1].t) c = { ...keys[keys.length - 1] };
  else {
    let i = 0; while (keys[i + 1].t < t) i++;
    const a = keys[i], b = keys[i + 1], u = easeIO((t - a.t) / Math.max(1e-3, b.t - a.t));
    c = { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), u)) };
  }
  if (drift) { c.x += Math.sin(t * 0.21) * 12 * drift / c.z; c.y += Math.sin(t * 0.17 + 1) * 7 * drift / c.z; c.z *= 1 + 0.015 * drift * Math.sin(t * 0.13); }
  return c;
}
/** shots [{t, x, y, z, move}] -> keys: each shot is reached at its t, after moving for `move` s */
export function shots(list, defMove = 2.2) {
  const s = list.filter(Boolean).slice().sort((a, b) => a.t - b.t), keys = [];
  for (const sh of s) {
    const prev = keys[keys.length - 1], mv = sh.move ?? defMove;
    if (prev) { const st = Math.max(prev.t, sh.t - mv); if (st > prev.t) keys.push({ t: st, x: prev.x, y: prev.y, z: prev.z }); }
    keys.push({ t: sh.t, x: sh.x, y: sh.y, z: sh.z });
  }
  return keys;
}
/** apply a camera {x, y, z}: the point (x, y) lands at the frame centre, zoomed z */
export function withCam(ctx, c, fn, p = 1) {
  ctx.save();
  const z = Math.pow(c.z ?? c.zoom ?? 1, p);
  ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-(W / 2 + (c.x - W / 2) * p), -(H / 2 + (c.y - H / 2) * p));
  fn(z);
  ctx.restore();
}
export const wallCam = (c) => ({ x: c.x, y: c.y, zoom: c.z });

// ------------------------------------------------------------------ light
export function glow(ctx, x, y, r, rgb, a) {
  if (a <= 0.004 || r <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${Math.min(1, a)})`); g.addColorStop(0.4, `rgba(${rgb},${Math.min(1, a) * 0.35})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}
/** a living flame with its base at (x, y); s = height in px; hue 'fire' | 'blue' (gas) | 'candle' */
export function flame(ctx, x, y, s, t, seed = 0, hue = 'fire', a = 1) {
  if (a <= 0.01 || s <= 0.5) return;
  const fl = 0.85 + 0.3 * noise1(t * 7 + seed * 9), lean = (noise1(t * 3.1 + seed * 4) - 0.5) * 0.5;
  const h = s * fl, w = s * (hue === 'candle' ? 0.22 : 0.38);
  const tipx = x + lean * s * 0.6;
  const cols = hue === 'blue' ? ['255,255,255', '120,170,255', '40,80,230'] : hue === 'candle' ? ['255,255,235', '255,210,120', '255,130,40'] : ['255,250,210', '255,170,60', '230,70,20'];
  glow(ctx, x, y - h * 0.4, s * 2.4, hue === 'blue' ? '90,130,255' : '255,160,70', 0.28 * a * fl);
  ctx.save(); ctx.globalAlpha = a;
  const path = (k) => { ctx.beginPath(); ctx.moveTo(x - w * k, y); ctx.bezierCurveTo(x - w * k * 1.1, y - h * 0.45 * k, tipx - w * 0.2 * k, y - h * 0.7, tipx, y - h * (0.4 + 0.6 * k));
    ctx.bezierCurveTo(tipx + w * 0.2 * k, y - h * 0.7, x + w * k * 1.1, y - h * 0.45 * k, x + w * k, y); ctx.quadraticCurveTo(x, y + w * 0.6 * k, x - w * k, y); };
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = `rgba(${cols[2]},0.75)`; path(1); ctx.fill();
  ctx.fillStyle = `rgba(${cols[1]},0.85)`; path(0.66); ctx.fill();
  ctx.fillStyle = `rgba(${cols[0]},0.95)`; path(0.36); ctx.fill();
  ctx.restore();
}
/** a lantern: frame + glowing glass, hung or set at (x, y) = its base */
export function lantern(ctx, x, y, s, t, seed = 0, col = '#3a2a1a') {
  glow(ctx, x, y - s * 0.6, s * 3.2, '255,180,90', 0.45 * (0.9 + 0.1 * noise1(t * 3 + seed)));
  ctx.save();
  ctx.fillStyle = 'rgba(255,214,140,0.9)'; ctx.beginPath(); ctx.roundRect(x - s * 0.32, y - s * 0.95, s * 0.64, s * 0.8, s * 0.12); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = s * 0.07; ctx.stroke();
  ctx.fillStyle = col; ctx.fillRect(x - s * 0.4, y - s * 0.17, s * 0.8, s * 0.17); ctx.fillRect(x - s * 0.34, y - s * 1.08, s * 0.68, s * 0.15);
  ctx.beginPath(); ctx.arc(x, y - s * 1.12, s * 0.16, Math.PI, 0); ctx.lineWidth = s * 0.05; ctx.stroke();
  ctx.restore();
  flame(ctx, x, y - s * 0.25, s * 0.42, t, seed, 'candle');
}

// ------------------------------------------------------------------ people
export const FAM = {
  bia: 'brazil', davi: 'brazil', mae: 'brazil', seujorge: 'brazil', cida: 'brazil', beto: 'brazil',
  salim: 'oman', hamad: 'oman', mariam: 'oman', goat: 'oman', fumiko: 'japan', hana: 'japan',
  rosa: 'peru', killa: 'peru', inti: 'peru', minho: 'korea', jun: 'korea', seoyeon: 'korea', dohyun: 'korea',
  lea: 'france', theo: 'france', odette: 'france', avi: 'israel', tamar: 'israel', eitan: 'israel', ima: 'israel', abba: 'israel',
  walt: 'us', maisie: 'us', luke: 'us', mom: 'us', june: 'us', biscuit: 'us',
};
const MOD = { brazil, oman, japan, peru, korea, france, israel, us };
const RIGB = new Set(['peru', 'korea', 'france', 'israel']);
/** draw anyone in their family's style. o = {x, y, scale, t, talk, pose, facing}; pose may be {from, to, k} */
export function person(ctx, who, o) {
  const fam = FAM[who]; if (!fam) return;
  let pose = o.pose || 'stand';
  if (pose && typeof pose === 'object' && !RIGB.has(fam)) pose = pose.k > 0.5 ? pose.to : pose.from; // pose.js families snap at the midpoint
  if (!RIGB.has(fam) && pose === 'bow') pose = 'sad';
  if (!RIGB.has(fam) && pose === 'wave') pose = 'happy';
  try {
    if (RIGB.has(fam)) { // these modules paint through an offscreen at `scale`: render at the real zoom so they stay crisp
      const m = ctx.getTransform(), s = Math.max(0.05, Math.hypot(m.a, m.b));
      ctx.save(); ctx.scale(1 / s, 1 / s);
      MOD[fam].drawPerson(ctx, who, { ...o, pose, x: o.x * s, y: o.y * s, scale: (o.scale || 1) * s });
      ctx.restore();
    } else MOD[fam].drawPerson(ctx, who, { ...o, pose });
  } catch (e) { console.error('person', who, e); }
}
/** mouth for `who` at t: their own lines plus any group lines they belong to (elders, children, family, company) */
export function talkOf(stage, who, t, groups = []) {
  let a = stage.amp(who, t);
  for (const g of groups) a = Math.max(a, stage.amp(g, t));
  return a;
}

// ------------------------------------------------------------------ stars
let STARS = null;
export function starfield(ctx, t, a = 1, x0 = 0, y0 = 0, w = W, h = H * 0.7, n = 220, seed = 3) {
  if (a <= 0.01) return;
  const r = rng(seed);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * w, y = y0 + r() * h, s = 0.6 + r() * 1.8, ph = r() * 10;
    const tw = 0.55 + 0.45 * Math.sin(t * (0.8 + r() * 1.6) + ph);
    ctx.fillStyle = `rgba(255,248,225,${a * tw * (0.4 + 0.6 * r())})`;
    ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ paper / texture helpers
export function grain(g, w, h, n, seed, col = 'rgba(80,60,40,0.05)', len = 14) {
  const r = rng(seed); g.save(); g.strokeStyle = col; g.lineWidth = 1;
  for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, a = r() * TAU, l = 3 + r() * len; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  g.restore();
}
/** a hand-torn (deckled) polygon edge */
export function tornPoly(g, pts, seed, amp = 4, step = 10) {
  const r = rng(seed); g.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / step));
    for (let k = 0; k < n; k++) { const u = k / n; const x = lerp(a[0], b[0], u) + (r() - 0.5) * amp, y = lerp(a[1], b[1], u) + (r() - 0.5) * amp; (i === 0 && k === 0) ? g.moveTo(x, y) : g.lineTo(x, y); }
  }
  g.closePath();
}
/** an ink-wash brush stroke from (x0,y0) to (x1,y1) */
export function brush(g, x0, y0, x1, y1, w, col, seed = 1) {
  const r = rng(seed), n = 18;
  g.save(); g.fillStyle = col;
  for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u) + (r() - 0.5) * w * 0.3, y = lerp(y0, y1, u) + (r() - 0.5) * w * 0.3, ww = w * (0.55 + 0.45 * Math.sin(Math.PI * u)) * (0.8 + r() * 0.4);
    g.globalAlpha = 0.18 + r() * 0.2; g.beginPath(); g.ellipse(x, y, ww, ww * 0.6, Math.atan2(y1 - y0, x1 - x0), 0, TAU); g.fill(); }
  g.restore();
}
/** eight-point star (two squares) */
export function star8(g, x, y, r) {
  g.beginPath();
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - Math.PI / 2, rr = i % 2 ? r * 0.72 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  g.closePath();
}

// ------------------------------------------------------------------ rooms (static backgrounds, cached once)
const ROOMS = {};
export function room(name) {
  if (ROOMS[name]) return ROOMS[name];
  const c = mkCanvas(W, H), g = c.getContext('2d');
  ({ japan: roomJapan, israel: roomIsrael, oman: roomOman, france: roomFrance, brazil: roomBrazil })[name](g);
  return (ROOMS[name] = c);
}

function roomJapan(g) { // sumi-e ink wash on paper grain, shoji and tatami, a scroll in the tokonoma
  g.fillStyle = '#e9dfc8'; g.fillRect(0, 0, W, H);
  grain(g, W, H, 2600, 11, 'rgba(90,70,40,0.06)', 18);
  // back wall shoji grid
  g.fillStyle = 'rgba(245,238,220,0.9)'; g.fillRect(180, 120, 1100, 560);
  g.strokeStyle = 'rgba(40,32,26,0.65)';
  for (let x = 180; x <= 1280; x += 110) { g.lineWidth = x % 550 === 180 ? 7 : 3; g.beginPath(); g.moveTo(x, 120); g.lineTo(x, 680); g.stroke(); }
  for (let y = 120; y <= 680; y += 80) { g.lineWidth = 3; g.beginPath(); g.moveTo(180, y); g.lineTo(1280, y); g.stroke(); }
  // a moon behind the shoji
  const mg = g.createRadialGradient(560, 300, 10, 560, 300, 150); mg.addColorStop(0, 'rgba(255,250,230,0.8)'); mg.addColorStop(1, 'rgba(255,250,230,0)');
  g.fillStyle = mg; g.fillRect(400, 150, 320, 320);
  // tokonoma with an ink-wash mountain scroll
  g.fillStyle = 'rgba(60,46,34,0.85)'; g.fillRect(1340, 90, 440, 620);
  g.fillStyle = '#efe6cf'; g.fillRect(1440, 150, 240, 440);
  brush(g, 1460, 470, 1560, 260, 22, 'rgba(30,30,40,0.5)', 4); brush(g, 1560, 260, 1660, 470, 18, 'rgba(30,30,40,0.45)', 5);
  brush(g, 1500, 520, 1650, 380, 14, 'rgba(30,30,40,0.3)', 6);
  g.fillStyle = 'rgba(190,40,30,0.8)'; g.fillRect(1650, 540, 14, 14);
  // tatami floor
  g.fillStyle = '#cdbf8e'; g.fillRect(0, 700, W, 380);
  grain(g, W, 380, 1500, 12, 'rgba(110,100,40,0.12)', 30);
  g.strokeStyle = 'rgba(40,40,30,0.55)'; g.lineWidth = 6;
  for (const x of [0, 640, 1280]) { g.beginPath(); g.moveTo(x, 700); g.lineTo(x - 200, H); g.stroke(); }
  g.beginPath(); g.moveTo(0, 700); g.lineTo(W, 700); g.stroke();
  // ink wash shadows at the edges (night)
  const v = g.createRadialGradient(W / 2, H * 0.55, 200, W / 2, H * 0.55, 1150); v.addColorStop(0, 'rgba(20,16,30,0)'); v.addColorStop(1, 'rgba(20,16,30,0.75)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
}

function papercut(g, cx, cy, s, col, seed) { // a symmetric lace motif (pomegranate tree) cut from paper
  const r = rng(seed);
  g.save(); g.translate(cx, cy); g.fillStyle = col;
  for (const sx of [-1, 1]) {
    g.save(); g.scale(sx, 1);
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + i * 0.32, d = s * (0.45 + 0.25 * (i % 2));
      g.beginPath(); g.ellipse(Math.cos(a) * d * 0.9 + s * 0.08, Math.sin(a) * d * 0.9 - s * 0.2, s * 0.1, s * 0.05, a, 0, TAU); g.fill(); }
    g.beginPath(); g.moveTo(0, s * 0.6); g.quadraticCurveTo(s * 0.12, 0, s * 0.42, -s * 0.5); g.lineWidth = s * 0.05; g.strokeStyle = col; g.stroke();
    g.beginPath(); g.arc(s * 0.42, -s * 0.5, s * 0.09, 0, TAU); g.fill();
    g.restore();
  }
  g.fillRect(-s * 0.04, -s * 0.2, s * 0.08, s * 0.8);
  g.restore();
}
function roomIsrael(g) { // papercut: lace-like symmetric silhouettes, candle gold on deep blue
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0f1a44'); bg.addColorStop(1, '#1a2a63'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // a big arched window of Jerusalem stone, cut paper
  g.fillStyle = '#e8d6a4';
  g.beginPath(); g.rect(0, 0, W, H);
  g.moveTo(700, 640); g.lineTo(700, 300); g.arc(960, 300, 260, Math.PI, 0); g.lineTo(1220, 640); g.closePath(); g.fill('evenodd');
  g.globalCompositeOperation = 'destination-out';
  // lace holes in the paper wall
  for (let y = 40; y < 700; y += 64) for (let x = 40; x < W; x += 64) {
    if (x > 640 && x < 1280 && y > 0) continue;
    const k = ((x / 64) + (y / 64)) % 2;
    g.beginPath(); if (k) { g.arc(x, y, 9, 0, TAU); } else { star8(g, x, y, 13); } g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  // city of Jerusalem in the window, cut paper silhouettes
  g.fillStyle = '#28386e';
  g.beginPath(); g.moveTo(700, 640); for (let x = 700; x <= 1220; x += 40) g.lineTo(x, 520 - (Math.floor(x / 40) % 3) * 30); g.lineTo(1220, 640); g.fill();
  g.beginPath(); g.arc(960, 470, 60, Math.PI, 0); g.fill(); g.fillRect(900, 470, 120, 80);
  for (let i = 0; i < 40; i++) { const r = rng(i + 5); g.fillStyle = 'rgba(255,240,200,0.7)'; g.beginPath(); g.arc(720 + r() * 480, 90 + r() * 300, 1 + r() * 1.5, 0, TAU); g.fill(); }
  // pomegranate trees either side
  papercut(g, 360, 380, 300, '#d9b86a', 3); papercut(g, 1560, 380, 300, '#d9b86a', 4);
  // the table: white cloth with a scalloped lace edge
  g.fillStyle = '#20306a'; g.fillRect(0, 640, W, 440);
  g.fillStyle = '#f4ead2'; g.beginPath(); g.moveTo(240, 700); g.lineTo(1680, 700); g.lineTo(1700, 860);
  for (let x = 1700; x >= 220; x -= 40) g.arc(x - 20, 860, 20, 0, Math.PI);
  g.closePath(); g.fill();
  g.globalCompositeOperation = 'destination-out';
  for (let x = 260; x < 1680; x += 40) { g.beginPath(); g.arc(x, 840, 6, 0, TAU); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  // challah under its cover
  g.fillStyle = '#7a1f3a'; g.beginPath(); g.ellipse(1260, 708, 110, 34, 0, Math.PI, 0); g.fill();
  g.strokeStyle = '#d9b86a'; g.lineWidth = 4; g.stroke();
}

function roomOman(g) { // a stone terrace at night: indigo sky, eight-point star tiles, the silver falaj
  const sky = g.createLinearGradient(0, 0, 0, 700); sky.addColorStop(0, '#0b0f38'); sky.addColorStop(1, '#2a2c6e'); g.fillStyle = sky; g.fillRect(0, 0, W, 760);
  // distant mountains
  g.fillStyle = '#1a1a44'; g.beginPath(); g.moveTo(0, 640); for (let x = 0; x <= W; x += 120) g.lineTo(x, 560 - 80 * Math.abs(Math.sin(x * 0.004)) - 40 * hash(x)); g.lineTo(W, 760); g.lineTo(0, 760); g.fill();
  // stone house walls with a pointed arch door, tiled panel
  g.fillStyle = '#b48d5c'; g.fillRect(1380, 240, 540, 520);
  g.fillStyle = '#9c774a'; for (let y = 250; y < 760; y += 36) for (let x = 1380 + ((y / 36) % 2) * 30; x < W; x += 60) g.fillRect(x, y, 56, 32);
  g.fillStyle = '#1d1840'; g.beginPath(); g.moveTo(1540, 760); g.lineTo(1540, 520); g.quadraticCurveTo(1540, 430, 1620, 400); g.quadraticCurveTo(1700, 430, 1700, 520); g.lineTo(1700, 760); g.fill();
  g.save(); g.beginPath(); g.rect(1740, 300, 150, 300); g.clip(); g.fillStyle = '#2b3a8a'; g.fillRect(1740, 300, 150, 300);
  for (let y = 300; y < 610; y += 50) for (let x = 1740; x < 1900; x += 50) { g.fillStyle = '#e8e3d0'; star8(g, x + 25, y + 25, 22); g.fill(); g.fillStyle = '#2b3a8a'; star8(g, x + 25, y + 25, 12); g.fill(); }
  g.restore(); g.strokeStyle = '#e8d9a8'; g.lineWidth = 6; g.strokeRect(1740, 300, 150, 300);
  // terrace floor
  g.fillStyle = '#c9a66e'; g.fillRect(0, 760, W, 320);
  g.fillStyle = 'rgba(120,90,50,0.35)'; for (let x = -40; x < W; x += 140) { g.beginPath(); g.moveTo(x, 760); g.lineTo(x - 60, H); g.lineTo(x - 52, H); g.lineTo(x + 6, 760); g.fill(); }
  // parapet with geometric frieze
  g.fillStyle = '#a7834f'; g.fillRect(0, 730, 1380, 40);
  for (let x = 20; x < 1380; x += 40) { g.fillStyle = '#e8e3d0'; star8(g, x, 750, 12); g.fill(); }
  // the falaj channel
  g.fillStyle = '#8a6a40'; g.fillRect(0, 980, W, 46); g.fillStyle = '#9fb3d8'; g.fillRect(0, 990, W, 26);
  // palms
  for (const [px, ph] of [[160, 420], [330, 360]]) {
    g.strokeStyle = '#2a2050'; g.lineWidth = 14; g.beginPath(); g.moveTo(px, 740); g.quadraticCurveTo(px + 20, 740 - ph / 2, px, 740 - ph); g.stroke();
    g.fillStyle = '#25224e';
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.5; g.beginPath(); g.ellipse(px + Math.cos(a) * 70, 740 - ph + Math.sin(a) * 40 + 20, 80, 14, a, 0, TAU); g.fill(); }
  }
}

function roomFrance(g) { // impressionist dabs: a Montmartre kitchen, night blues and lamplight, rooftops in the window
  const r = rng(77);
  const colAt = (x, y) => {
    if (y > 760) return [[96, 62, 48], [130, 84, 60], [70, 48, 52]];                                 // floorboards
    if (x > 260 && x < 860 && y > 140 && y < 560) {                                                   // the window
      if (y > 400 - 60 * Math.abs(Math.sin(x * 0.02)) - (x > 520 && x < 600 ? 120 : 0)) return [[34, 40, 80], [54, 58, 110], [255, 200, 110]]; // rooftops, lit windows
      return [[28, 40, 96], [44, 62, 130], [70, 90, 160]];                                           // night sky
    }
    if (x > 1080 && x < 1560 && y > 470 && y < 760) return [[38, 38, 44], [60, 58, 64], [24, 24, 30]]; // the old stove
    return [[60, 70, 120], [86, 92, 150], [110, 100, 140]];                                           // blue walls
  };
  g.fillStyle = '#2a2f5c'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 26000; i++) {
    const x = r() * W, y = r() * H, cs = colAt(x, y), c = cs[(r() * cs.length) | 0];
    const lamp = Math.max(0, 1 - Math.hypot(x - 1320, y - 420) / 900);
    const k = 0.75 + r() * 0.4;
    g.fillStyle = `rgb(${Math.min(255, c[0] * k + 120 * lamp)},${Math.min(255, c[1] * k + 80 * lamp)},${Math.min(255, c[2] * k + 20 * lamp)})`;
    g.beginPath(); g.ellipse(x, y, 7 + r() * 6, 3 + r() * 2.5, r() * 0.6 - 0.3 + (y > 760 ? 0 : 1.2), 0, TAU); g.fill();
  }
  // window frame + stove outline in dabs
  g.strokeStyle = 'rgba(230,220,200,0.8)'; g.lineWidth = 12; g.strokeRect(260, 140, 600, 420); g.beginPath(); g.moveTo(560, 140); g.lineTo(560, 560); g.stroke();
  g.fillStyle = '#1a1a20'; g.fillRect(1080, 470, 480, 26);
  g.fillStyle = 'rgba(200,170,90,0.9)'; for (const x of [1140, 1500]) { g.beginPath(); g.arc(x, 640, 22, 0, TAU); g.fill(); }
  // Sacré-Cœur dome far away in the window
  g.fillStyle = 'rgba(235,230,220,0.85)'; g.beginPath(); g.arc(700, 260, 40, Math.PI, 0); g.fill(); g.fillRect(660, 258, 80, 40);
}

function roomBrazil(g) { // bold modernism: flat colour blocks, the black-and-white wave pavement, a wood oven
  g.fillStyle = '#1b6f5a'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#f2c230'; g.fillRect(0, 0, 640, 760);
  g.fillStyle = '#e8508f'; g.fillRect(1500, 0, 420, 760);
  g.fillStyle = '#2a59c9'; g.fillRect(640, 0, 860, 140);
  // the brick wood oven: a great dome
  g.fillStyle = '#c0532c'; g.beginPath(); g.moveTo(760, 760); g.lineTo(760, 520); g.arc(1080, 520, 320, Math.PI, 0); g.lineTo(1400, 760); g.fill();
  g.fillStyle = '#9b3d1f'; for (let row = 0; row < 8; row++) for (let i = 0; i < 12; i++) { const a = Math.PI + (i + (row % 2) * 0.5) * Math.PI / 12, rr = 300 - row * 34; g.fillRect(1080 + Math.cos(a) * rr - 14, 520 + Math.sin(a) * rr - 6, 28, 12); }
  g.fillStyle = '#1a0c08'; g.beginPath(); g.moveTo(950, 760); g.lineTo(950, 610); g.arc(1080, 610, 130, Math.PI, 0); g.lineTo(1210, 760); g.fill();
  g.fillStyle = '#5a2a18'; g.fillRect(1050, 120, 60, 120);
  // wave pavement floor
  g.fillStyle = '#f4efe2'; g.fillRect(0, 760, W, 320);
  g.fillStyle = '#141414';
  for (let row = 0; row < 6; row++) { const y0 = 790 + row * 56; g.beginPath(); g.moveTo(0, y0);
    for (let x = 0; x <= W; x += 20) g.lineTo(x, y0 + Math.sin(x * 0.012 + row * 1.3) * 16); for (let x = W; x >= 0; x -= 20) g.lineTo(x, y0 + 22 + Math.sin(x * 0.012 + row * 1.3 + 0.4) * 16); g.fill(); }
  // the kneading table
  g.fillStyle = '#8a5a2b'; g.fillRect(180, 690, 560, 34); g.fillRect(210, 724, 24, 130); g.fillRect(690, 724, 24, 130);
  // a big flat sun and leaf shapes on the wall
  g.fillStyle = '#ff8a2a'; g.beginPath(); g.arc(320, 240, 110, 0, TAU); g.fill();
  g.fillStyle = '#145846'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(1640 + i * 50, 600 - i * 90, 120, 34, -0.6 - i * 0.2, 0, TAU); g.fill(); }
}

// ------------------------------------------------------------------ the wall by firelight (scenes 13 to 15)
export function archClip(c, win, pad = 0) {
  const { x, y, w, h } = win, r = w / 2 + pad, top = y - h / 2 + w / 2;
  c.beginPath(); c.moveTo(x - r, y + h / 2 + pad); c.lineTo(x - r, top); c.arc(x, top, r, Math.PI, 0); c.lineTo(x + r, y + h / 2 + pad); c.closePath();
}
export const beat = (t, bpm = 104) => { const p = (((t * bpm) / 60) % 1 + 1) % 1; return Math.exp(-p * 6); };
export function embers(c, x, y, t, n, spread, rise, seed, a = 1) {
  if (a <= 0.01) return;
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const sp = 0.35 + hash(i * 7 + seed) * 0.5, p = (((t * sp + hash(i + seed * 3)) % 1) + 1) % 1;
    const ex = x + (hash(i * 3.1 + seed) - 0.5) * spread + Math.sin(t * 2 + i) * spread * 0.2 * p, ey = y - p * rise;
    c.fillStyle = `rgba(255,${150 + 80 * (1 - p)},60,${a * (1 - p) * 0.9})`;
    c.beginPath(); c.arc(ex, ey, 0.6 + 1.2 * (1 - p), 0, TAU); c.fill();
  }
  c.restore();
}
/** each warm home lit by its own flame, drawn in wall world coordinates (windows = wall.js windows) */
export function homeFires(c, t, windows, fams = ['oman', 'france', 'israel', 'japan', 'brazil'], skip = null, alpha = 1) {
  if (alpha <= 0.01) return;
  const src = {
    oman: (x, y, w, h) => lantern(c, x + w * 0.18, y + h * 0.42, h * 0.26, t, 1),
    france: (x, y, w, h) => { c.fillStyle = '#1b1b24'; c.fillRect(x - w * 0.36, y + h * 0.36, w * 0.72, h * 0.1);
      for (let i = -1; i <= 1; i += 2) flame(c, x + i * w * 0.18, y + h * 0.36, h * 0.12, t, 3 + i, 'blue'); },
    israel: (x, y, w, h) => { for (const i of [-1, 1]) { c.fillStyle = '#f4ead2'; c.fillRect(x + i * w * 0.16 - 1.5, y + h * 0.18, 3, h * 0.22);
      flame(c, x + i * w * 0.16, y + h * 0.18, h * 0.11, t, 5 + i, 'candle'); } },
    japan: (x, y, w, h) => { c.fillStyle = '#2b1e16'; c.beginPath(); c.ellipse(x - w * 0.12, y + h * 0.42, w * 0.2, h * 0.07, 0, 0, TAU); c.fill();
      glow(c, x - w * 0.12, y + h * 0.38, w * 0.5, '255,90,30', 0.5 + 0.2 * noise1(t * 3)); embers(c, x - w * 0.12, y + h * 0.38, t, 8, w * 0.3, h * 0.4, 9, 0.8); },
    brazil: (x, y, w, h) => flame(c, x + w * 0.2, y + h * 0.4, h * 0.14, t, 7, 'candle'),
    korea: (x, y, w, h) => { lantern(c, x - w * 0.15, y + h * 0.42, h * 0.24, t, 4); },
  };
  c.save(); c.globalAlpha = alpha;
  for (const f of fams) {
    if (f === skip || !src[f]) continue;
    const { x, y, w, h } = windows[f];
    c.save(); archClip(c, windows[f]); c.clip();
    glow(c, x, y + h * 0.3, h * 0.9, '255,150,60', 0.22 + 0.08 * noise1(t * 4 + x));
    src[f](x, y, w, h);
    c.restore();
    glow(c, x, y + h * 0.1, w * 2.4, '255,150,70', 0.09 + 0.05 * noise1(t * 3.3 + y));
  }
  c.restore();
}
