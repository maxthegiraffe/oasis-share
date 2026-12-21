// kit-s3b.js: helpers shared by scenes 7 (Made of Stars), 8 (Oman) and 9 (France): Act Two, the power is out.
//   nightWall(ctx, t, cam, o)          the wall with every unlit window lit only by a flashlight, lantern or candles
//   nightShot(ctx, fam, k, t, inside, o) windowShot with the same night dressing (open k 0 -> 1, close 1 -> 0)
//   aurora(ctx, t, a, box)             green and violet curtains in any coordinate space
//   starfield(ctx, t, a, box, n, seed) a dense twinkling field of stars
// Everything is a pure function of t.
import { drawWall, windowShot, windowCamera, windows, FAMILIES } from './wall.js';
export * from './kit-s4.js';
import { clamp, lerp, smooth, hash, noise1, easeIO, TAU, W, H } from './kit-s4.js';

// what each family found in a drawer when the lights died
export const LIGHT_KIND = { us: 'torch', brazil: 'lamp', oman: 'lantern', japan: 'lamp', peru: 'candles', korea: 'torch', france: 'torch', israel: 'candles' };

export function wallOpts(t, warm, extra = {}) {
  const dark = {};
  for (const f of FAMILIES) dark[f] = (warm[f] || 0) > 0.5 ? 0 : 1;
  return { t, warm, glow: 0, dark, billboard: 0, ...extra };
}

function archClip(c, fam, inset = 3) {
  const { x, y, w, h } = windows[fam], r = w / 2 - inset, cy = y - h / 2 + w / 2;
  c.beginPath(); c.moveTo(x - r, y + h / 2 - inset); c.lineTo(x - r, cy); c.arc(x, cy, r, Math.PI, TAU); c.lineTo(x + r, y + h / 2 - inset); c.closePath();
}
function g(c, x, y, r, col, a) {
  if (a <= 0.004 || r <= 0) return;
  const gr = c.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`);
  c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2);
}

// One window lit by a hand light (wall coordinates). a = how visible.
export function windowLight(c, fam, t, a = 1) {
  if (a <= 0.01) return;
  const { x, y, w, h } = windows[fam], kind = LIGHT_KIND[fam], sd = FAMILIES.indexOf(fam) + 1;
  const fl = 0.8 + 0.2 * noise1(t * 5 + sd * 7);
  c.save(); c.globalAlpha = a;
  archClip(c, fam); c.clip();
  c.fillStyle = '#0a0b16'; c.fillRect(x - w, y - h, 2 * w, 2 * h);
  c.globalCompositeOperation = 'lighter';
  const lx = x + (sd % 2 ? 0.16 : -0.16) * w, ly = y + h * 0.22;
  g(c, lx, ly, h * 0.75, '255,190,110', 0.55 * fl);
  if (kind === 'torch') { // a beam swinging slowly across the room
    const sw = Math.sin(t * 0.8 + sd) * 0.7;
    c.fillStyle = `rgba(255,248,220,${0.3 * fl})`;
    c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx + Math.sin(sw - 0.25) * h, ly - Math.cos(sw - 0.25) * h); c.lineTo(lx + Math.sin(sw + 0.25) * h, ly - Math.cos(sw + 0.25) * h); c.fill();
  }
  c.globalCompositeOperation = 'source-over';
  // someone beside the light, head lifted, rim-lit
  const hx = x - (sd % 2 ? 0.14 : -0.14) * w + Math.sin(t * 0.6 + sd) * w * 0.03, hy = y + h * 0.13;
  c.fillStyle = 'rgba(6,6,12,0.92)';
  c.beginPath(); c.ellipse(hx, y + h * 0.5, w * 0.26, h * 0.22, 0, 0, TAU); c.fill();
  c.beginPath(); c.arc(hx, hy, w * 0.12, 0, TAU); c.fill();
  c.strokeStyle = `rgba(255,200,130,${0.6 * fl})`; c.lineWidth = 1.2;
  c.beginPath(); c.arc(hx, hy, w * 0.12, sd % 2 ? -1.2 : 1.9, sd % 2 ? 1.2 : 4.3); c.stroke();
  // the light itself
  if (kind === 'candles') for (const dx of [-5, 3, 9]) { c.fillStyle = '#f2e8d0'; c.fillRect(lx + dx - 1.5, ly - 2, 3, 9); c.fillStyle = `rgba(255,${200 + 30 * fl | 0},120,1)`; c.beginPath(); c.ellipse(lx + dx, ly - 5 + Math.sin(t * 9 + dx) * 0.6, 1.6, 3, 0, 0, TAU); c.fill(); }
  else if (kind === 'lantern') { c.fillStyle = '#3a2a1a'; c.fillRect(lx - 4, ly - 8, 8, 2); c.fillStyle = `rgba(255,${190 + 40 * fl | 0},110,1)`; c.fillRect(lx - 3.5, ly - 6, 7, 10); }
  else if (kind === 'lamp') { c.fillStyle = `rgba(255,${210 + 30 * fl | 0},140,1)`; c.beginPath(); c.ellipse(lx, ly, 4, 6, 0, 0, TAU); c.fill(); }
  else { c.fillStyle = '#c9c9c9'; c.fillRect(lx - 2.5, ly - 1, 5, 9); c.fillStyle = '#fff8e0'; c.fillRect(lx - 3, ly - 3, 6, 3); }
  c.restore();
  // the muntins over the glass again, and a little spill on the sill
  c.save(); c.globalAlpha = a * 0.75; c.strokeStyle = '#1d1814'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x, y - h / 2 + 4); c.lineTo(x, y + h / 2); c.moveTo(x - w / 2, y + h * 0.1); c.lineTo(x + w / 2, y + h * 0.1); c.stroke();
  c.globalCompositeOperation = 'lighter'; g(c, x, y + h * 0.55, h * 0.9, '255,180,100', 0.16 * fl * a);
  c.restore();
}

// ---------------------------------------------------------------- the sky
// curtains of light: box = {x0, x1, y (the hem), h (height)}
export function aurora(c, t, a, box) {
  if (a <= 0.01) return;
  const { x0, x1, y, h } = box, n = 80, dx = (x1 - x0) / n;
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const u = i / n, x = x0 + i * dx + Math.sin(t * 0.3 + u * 9) * dx * 2;
    const hem = y + Math.sin(u * 7.3 + t * 0.22) * h * 0.18 + Math.sin(u * 17 - t * 0.5) * h * 0.06;
    const k = noise1(u * 14 + t * 0.35) * noise1(u * 5 - t * 0.18 + 40);
    const al = a * (0.12 + 0.55 * k * k) * Math.sin(Math.PI * u);
    if (al < 0.01) continue;
    const hh = h * (0.55 + 0.6 * noise1(u * 9 + t * 0.2 + 7));
    const gr = c.createLinearGradient(0, hem, 0, hem - hh);
    gr.addColorStop(0, `rgba(80,255,170,${al})`); gr.addColorStop(0.35, `rgba(60,220,160,${al * 0.7})`);
    gr.addColorStop(0.75, `rgba(150,80,240,${al * 0.45})`); gr.addColorStop(1, 'rgba(120,60,220,0)');
    c.fillStyle = gr; c.fillRect(x - dx * 0.9, hem - hh, dx * 1.8, hh);
  }
  c.restore();
}

const SF = new Map();
function starsFor(n, seed) {
  const key = n + ':' + seed;
  if (!SF.has(key)) {
    const a = [];
    for (let i = 0; i < n; i++) {
      const r = hash(i * 3.1 + seed), m = r > 0.985 ? 2.6 : r > 0.93 ? 1.6 : 0.6 + hash(i * 1.7 + seed) * 0.8;
      a.push({ u: hash(i * 7.7 + seed * 3), v: hash(i * 5.3 + seed * 11), m, ph: hash(i + seed) * 9, sp: 0.6 + hash(i * 2 + seed) * 2.4, col: hash(i * 9 + seed) > 0.8 ? '255,226,190' : hash(i * 9 + seed) < 0.15 ? '190,210,255' : '235,240,255' });
    }
    SF.set(key, a);
  }
  return SF.get(key);
}
// box = {x, y, w, h}; reveal 0..1 brings stars in from the brightest to the faintest
export function starfield(c, t, a, box, n = 500, seed = 1, reveal = 1) {
  if (a <= 0.01) return;
  const S = starsFor(n, seed);
  c.save();
  for (let i = 0; i < S.length; i++) {
    const s = S[i];
    const rk = s.m > 2 ? 0 : s.m > 1.5 ? 0.25 : 0.25 + 0.75 * (i / S.length);
    const ra = smooth(rk - 0.05, rk + 0.12, reveal); if (ra <= 0) continue;
    const tw = 0.55 + 0.45 * Math.sin(t * s.sp + s.ph);
    const x = box.x + s.u * box.w, y = box.y + s.v * box.h;
    c.fillStyle = `rgba(${s.col},${a * ra * tw})`;
    if (s.m > 2) { c.beginPath(); c.arc(x, y, 2.2, 0, TAU); c.fill(); c.fillRect(x - 7 * tw, y - 0.6, 14 * tw, 1.2); c.fillRect(x - 0.6, y - 7 * tw, 1.2, 14 * tw); }
    else c.fillRect(x - s.m / 2, y - s.m / 2, s.m, s.m);
  }
  c.restore();
}
// the milky way: a soft river of dust and faint stars across a box
export function milkyWay(c, t, a, box, angle = -0.3) {
  if (a <= 0.01) return;
  c.save(); c.globalCompositeOperation = 'lighter';
  c.translate(box.x + box.w / 2, box.y + box.h / 2); c.rotate(angle);
  const L = Math.hypot(box.w, box.h) * 0.6;
  for (let i = 0; i < 14; i++) {
    const u = i / 13 - 0.5, x = u * L * 1.6, yy = Math.sin(u * 5 + 1) * 30;
    const gr = c.createRadialGradient(x, yy, 0, x, yy, L * 0.22);
    gr.addColorStop(0, `rgba(170,160,230,${0.07 * a * (0.6 + 0.4 * hash(i))})`); gr.addColorStop(1, 'rgba(170,160,230,0)');
    c.save(); c.scale(1, 0.32); c.fillStyle = gr; c.fillRect(x - L * 0.22, yy / 0.32 - L * 0.22, L * 0.44, L * 0.44); c.restore();
  }
  c.restore();
}

// ---------------------------------------------------------------- the wall at night (power out)
function wallXf(c, cam) { c.translate(W / 2, H / 2); c.scale(cam.zoom, cam.zoom); c.translate(-cam.x, -cam.y); }
function dressing(c, t, cam, o, skip, skipA) {
  c.save(); wallXf(c, cam);
  // the aurora and the deep stars over the hill (Act Two's sky)
  const sa = o.sky ?? 1;
  if (sa > 0) {
    c.save(); c.globalAlpha = 1;
    starfield(c, t, 0.8 * sa, { x: 40, y: 40, w: 1840, h: 420 }, 260, 77);
    aurora(c, t, 0.75 * sa, { x0: 60, x1: 1860, y: 300, h: 260 });
    c.restore();
  }
  for (const f of FAMILIES) {
    if ((o.warm[f] || 0) > 0.5) continue;
    const a = f === skip ? skipA : 1;
    windowLight(c, f, t, a * (o.lightA ?? 1));
  }
  c.restore();
}
export function nightWall(ctx, t, cam, o) {
  drawWall(ctx, { ...wallOpts(t, o.warm), camera: cam, ...(o.wall || {}) });
  dressing(ctx, t, cam, o, null, 1);
}
export function nightShot(ctx, fam, k, t, inside, o) {
  k = clamp(k);
  windowShot(ctx, fam, k, inside, { ...wallOpts(t, o.warm), ...(o.wall || {}) });
  if (k >= 1) return;
  const C = windowCamera(fam, k), e = C.e, reveal = smooth(0.06, 0.55, e);
  const fade = 1 - smooth(0.0, 0.5, e); // the night dressing melts away as we pass through the glass
  dressing(ctx, t, C, { ...o, sky: (o.sky ?? 1) * fade, lightA: 1 }, fam, (1 - reveal));
}
export { windows, FAMILIES, windowCamera };
