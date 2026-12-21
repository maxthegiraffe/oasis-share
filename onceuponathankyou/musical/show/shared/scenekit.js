// scenekit.js: small helpers shared by the scene pages (camera tracks, wall overlays, people lookup).
// Everything is a pure function of t, so scenes stay seekable.
import * as US from './people/us.js';
import * as BR from './people/brazil.js';
import * as OM from './people/oman.js';
import * as JP from './people/japan.js';
import * as PE from './people/peru.js';
import * as KO from './people/korea.js';
import * as FR from './people/france.js';
import * as IL from './people/israel.js';
import { windows } from './wall.js';

export const W = 1920, H = 1080, TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
export const ramp = (t, a, d = 1) => clamp((t - a) / d);
export const bump = (t, a, b, f = 0.5) => ramp(t, a - f, f) * (1 - ramp(t, b, f)); // 0 -> 1 on [a,b] -> 0
export function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
export function noise(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i) * (1 - u) + hash(i + 1) * u; }

export const FAM_MODS = { us: US, brazil: BR, oman: OM, japan: JP, peru: PE, korea: KO, france: FR, israel: IL };
export const FAM_OF = {};
for (const [fam, m] of Object.entries(FAM_MODS)) for (const k of Object.keys(m.people)) FAM_OF[k] = fam;
export const CHORUS_ORDER = ['us', 'brazil', 'oman', 'japan', 'peru', 'korea', 'france', 'israel'];
export const KIDS = { us: ['maisie', 'luke'], brazil: ['bia', 'davi'], oman: ['hamad', 'mariam'], japan: ['hana'],
  peru: ['killa', 'inti'], korea: ['jun', 'seoyeon'], france: ['lea', 'theo'], israel: ['tamar', 'eitan'] };
export const FAMILY = { us: ['walt', 'mom', 'luke', 'maisie'], brazil: ['mae', 'bia', 'davi'], oman: ['salim', 'hamad', 'mariam'],
  japan: ['fumiko', 'hana'], peru: ['rosa', 'killa', 'inti'], korea: ['minho', 'jun', 'seoyeon'], france: ['odette', 'lea', 'theo'],
  israel: ['avi', 'tamar', 'eitan'] };

// Height of a person in local units (feet to top of head) at scale 1.
export function heightOf(who) {
  const p = FAM_MODS[FAM_OF[who]]?.people[who];
  if (!p) return 300;
  return p.H || p.h || (p.kid ? 260 : 420);
}
// Draw anybody by their who key (any family). Errors in one figure never take the frame down.
export function person(ctx, who, o) {
  const m = FAM_MODS[FAM_OF[who]];
  if (!m) return;
  ctx.save();
  try { m.drawPerson(ctx, who, o); } catch (e) { if (!person.warned) { console.warn('person', who, e); person.warned = true; } }
  ctx.restore();
}
// Head centre of a standing person drawn at (x, y, scale).
export const headOf = (who, x, y, s, pose) => ({ x, y: y - heightOf(who) * s * (pose === 'sit' ? 0.72 : pose === 'kneel' ? 0.75 : 0.9) });

// A keyframed track: keys [{t, d?, ...numbers}]; each key eases in over d seconds centred on its t.
// Pure: the value at t is the result of applying every key that has started.
export function track(keys, t, dflt = 1.6) {
  if (!keys.length) return {};
  const v = { ...keys[0] };
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i], d = k.d ?? dflt, s = (t - (k.t - d / 2)) / d;
    if (s <= 0) break;
    const e = ease(s);
    for (const key in k) if (key !== 't' && key !== 'd' && typeof k[key] === 'number') v[key] = lerp(v[key] ?? k[key], k[key], e);
  }
  return v;
}
// Keys sorted by time (later keys added out of order are fine).
export const sortKeys = (keys) => keys.filter(Boolean).sort((a, b) => a.t - b.t);

// Time inside a line at the start of a phrase (by character offset), so moments land on the word that names them.
export function wordTime(line, phrase) {
  if (!line) return null;
  const i = line.text.toLowerCase().indexOf(phrase.toLowerCase());
  if (i < 0) return line.t0;
  return line.t0 + (line.t1 - line.t0) * (i / Math.max(1, line.text.length));
}

// The wall camera transform (layer depth 1), so overlays sit on the wall exactly.
export function wallXform(ctx, cam) {
  ctx.translate(W / 2, H / 2); ctx.scale(cam.zoom, cam.zoom); ctx.translate(-cam.x, -cam.y);
}
export const wallToScreen = (cam, x, y) => ({ x: (x - cam.x) * cam.zoom + W / 2, y: (y - cam.y) * cam.zoom + H / 2 });
export function archPath(ctx, x, y, w, h) {
  const l = x - w / 2, top = y - h / 2, r = w / 2;
  ctx.moveTo(l, y + h / 2); ctx.lineTo(l, top + r); ctx.arc(x, top + r, r, Math.PI, 0); ctx.lineTo(l + w, y + h / 2); ctx.closePath();
}

// A family seen in its window on the wall (wall coordinates). figs: [{who, pose, dx (-1..1), talk, enter (0..1)}].
// cold 0..1 = MORE's blue light, warm the gold. alpha fades the whole overlay in.
const ROOMTONE = { us: '#7a3a2a', brazil: '#2e7a4e', oman: '#2b2d66', japan: '#4a3826', peru: '#8a3326', korea: '#8a7aa8', france: '#2e3c66', israel: '#18245a' };
export function windowFolk(ctx, fam, t, figs, { cold = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  const wn = windows[fam];
  const w = wn.w * 0.84, h = wn.h * 0.9;
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.beginPath(); archPath(ctx, wn.x, wn.y + wn.h * 0.02, w, h); ctx.clip();
  const g = ctx.createLinearGradient(0, wn.y - h / 2, 0, wn.y + h / 2);
  const warmTop = `rgba(255,214,150,1)`, coldTop = `rgba(120,160,255,1)`;
  g.addColorStop(0, cold > 0.5 ? coldTop : warmTop); g.addColorStop(1, ROOMTONE[fam]);
  ctx.fillStyle = g; ctx.fillRect(wn.x - w, wn.y - h, w * 2, h * 2);
  const floor = wn.y + h / 2 + 2;
  for (const f of figs) {
    const s = (f.scale ?? 0.2) * (heightOf(f.who) > 330 ? 0.82 : 1);
    const x = wn.x + (f.dx ?? 0) * w * 0.38 + (1 - (f.enter ?? 1)) * w * (f.dx >= 0 ? 0.9 : -0.9);
    person(ctx, f.who, { x, y: floor, scale: s, t, talk: f.talk || 0, pose: f.pose || 'stand', facing: f.facing ?? (f.dx > 0 ? -1 : 1) });
  }
  // glass light
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = cold > 0 ? `rgba(60,110,255,${0.32 * cold})` : 'rgba(0,0,0,0)';
  ctx.fillRect(wn.x - w, wn.y - h, w * 2, h * 2);
  ctx.globalCompositeOperation = 'lighter';
  const sg = ctx.createRadialGradient(wn.x, wn.y - h * 0.2, 2, wn.x, wn.y, h * 0.8);
  sg.addColorStop(0, cold > 0.5 ? 'rgba(80,130,255,0.25)' : 'rgba(255,200,120,0.22)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sg; ctx.fillRect(wn.x - w, wn.y - h, w * 2, h * 2);
  ctx.restore();
}

// Soft additive glow.
export function glow(ctx, x, y, r, col, a = 1) {
  if (a <= 0.005 || r <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = clamp(a);
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}

// Sparks rising from a point (pure in t; age = seconds since they started).
export function sparks(ctx, x, y, age, { n = 18, col = '255,210,120', spread = 60, rise = 120, life = 1.6, seed = 1 } = {}) {
  if (age < 0 || age > life + 0.5) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = hash(seed * 31 + i) * TAU, sp = 0.4 + hash(seed * 7 + i * 3) * 0.6, u = clamp(age / life);
    const px = x + Math.cos(a) * spread * sp * Math.sqrt(u), py = y + Math.sin(a) * spread * 0.4 * sp * u - rise * sp * u;
    const al = (1 - u) * (0.6 + 0.4 * Math.sin(age * 20 + i));
    if (al <= 0) continue;
    ctx.fillStyle = `rgba(${col},${al})`; ctx.beginPath(); ctx.arc(px, py, 1.4 + 2 * (1 - u), 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// A glowing device: kind 'phone' | 'laptop' | 'tv'. k = how lit (0..1). Cold blue screen light with a spill.
export function device(ctx, kind, x, y, s, t, k = 1, seed = 0) {
  const dims = { phone: [26, 46], laptop: [90, 58], tv: [170, 100], tablet: [60, 80] }[kind] || [26, 46];
  const w = dims[0] * s, h = dims[1] * s;
  const fl = k * (0.82 + 0.18 * noise(t * 6 + seed));
  ctx.save();
  if (kind === 'laptop') { ctx.fillStyle = '#20232c'; ctx.fillRect(x - w * 0.6, y + h / 2, w * 1.2, 8 * s); }
  ctx.fillStyle = '#0d0f16'; ctx.beginPath(); ctx.roundRect(x - w / 2 - 3 * s, y - h / 2 - 3 * s, w + 6 * s, h + 6 * s, 4 * s); ctx.fill();
  const g = ctx.createLinearGradient(x - w / 2, y - h / 2, x + w / 2, y + h / 2);
  g.addColorStop(0, `rgba(90,140,255,${fl})`); g.addColorStop(1, `rgba(150,90,240,${fl})`);
  ctx.fillStyle = g; ctx.fillRect(x - w / 2, y - h / 2, w, h);
  // scrolling content blocks
  ctx.fillStyle = `rgba(255,255,255,${0.35 * fl})`;
  const sc = (t * 30 * s) % (h * 0.5);
  for (let i = 0; i < 5; i++) { const yy = y - h / 2 + ((i * h * 0.25 - sc + h * 2) % (h * 1.25)); if (yy < y + h / 2 - 4 * s && yy > y - h / 2) ctx.fillRect(x - w * 0.4, yy, w * (0.5 + 0.3 * hash(i + seed)), 3 * s); }
  ctx.restore();
  glow(ctx, x, y, Math.max(w, h) * 3.2, `rgba(80,120,255,${0.35 * fl})`, 1);
}
