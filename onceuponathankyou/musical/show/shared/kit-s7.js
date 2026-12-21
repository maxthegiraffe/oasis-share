// kit-s7.js: small helpers shared by scenes 19 (Say It Out Loud) and 20 (Finale).
// Camera keys over the wall, a who -> family registry for drawing anyone in their own style, phones, glowing
// letters, window portraits (a family seen inside its arched window), and cue lookups by text.
// Everything is a pure function of t.
import { windows } from './wall.js';
import * as US from './people/us.js';
import * as BR from './people/brazil.js';
import * as OM from './people/oman.js';
import * as JP from './people/japan.js';
import * as PE from './people/peru.js';
import * as KO from './people/korea.js';
import * as FR from './people/france.js';
import * as IL from './people/israel.js';

export const W = 1920, H = 1080, TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, u) => a + (b - a) * u;
export const smooth = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const easeIO = (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const ramp = (t, a, d = 1) => smooth(a, a + d, t);
export const win = (t, a, b, fi = 0.5, fo = 0.5) => ramp(t, a - fi, fi) * (1 - ramp(t, b, fo));
export const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise1 = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u); };
export const pulse = (t, a, d = 0.6) => (t < a || t > a + d ? 0 : Math.sin(Math.PI * (t - a) / d));

// ---------------------------------------------------------------- cues
export function cueKit(stage) {
  const lines = stage.lines;
  const find = (re, who, fb = null) => {
    const l = stage.findLine(re, who);
    return l || fb || { t0: NaN, t1: NaN, text: '', missing: true };
  };
  // the moment a word is said inside a line (by its position in the text)
  const wordT = (line, word) => {
    if (!line || line.missing) return NaN;
    const i = line.text.toLowerCase().indexOf(String(word).toLowerCase());
    if (i < 0) return line.t0;
    return line.t0 + (line.t1 - line.t0) * (i / Math.max(1, line.text.length));
  };
  const all = (re, who) => lines.filter((l) => (!who || l.who === who) && (re instanceof RegExp ? re.test(l.text) : l.text.toLowerCase().includes(String(re).toLowerCase())));
  return { find, wordT, all, lines };
}
// a value that is NaN falls back
export const or = (v, fb) => (Number.isFinite(v) ? v : fb);

// ---------------------------------------------------------------- camera
// keys: [{t, x, y, z}] sorted by t. Between keys the camera eases (log-space zoom), so it is always moving.
export function camAt(keys, t) {
  if (t <= keys[0].t) return { ...keys[0] };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t < b.t) {
      const u = easeIO((t - a.t) / Math.max(0.001, b.t - a.t));
      return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), u)) };
    }
  }
  return { ...keys[keys.length - 1] };
}
// keep a zoomed camera inside the stage picture
export function boundCam(c) {
  const z = Math.max(0.2, c.z);
  if (z < 1) return { x: W / 2, y: H / 2, z };
  return { x: clamp(c.x, W / 2 / z, W - W / 2 / z), y: clamp(c.y, H / 2 / z, H - H / 2 / z), z };
}
export const wallCam = (c) => ({ x: c.x, y: c.y, zoom: c.z });
// the same transform wall.js uses for a parallax layer p (1 = the hill and homes, 1.12 = the stage floor)
export function applyCam(ctx, c, p = 1) {
  const z = Math.pow(c.z, p);
  ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-(W / 2 + (c.x - W / 2) * p), -(H / 2 + (c.y - H / 2) * p));
}
// a stage point -> screen
export function toScreen(c, x, y, p = 1) {
  const z = Math.pow(c.z, p);
  return { x: W / 2 + (x - (W / 2 + (c.x - W / 2) * p)) * z, y: H / 2 + (y - (H / 2 + (c.y - H / 2) * p)) * z };
}

// ---------------------------------------------------------------- people
export const FAMS = {
  us: { mod: US, who: ['walt', 'maisie', 'luke', 'mom', 'biscuit'] },
  brazil: { mod: BR, who: ['bia', 'davi', 'mae', 'seujorge'] },
  oman: { mod: OM, who: ['salim', 'hamad', 'mariam'] },
  japan: { mod: JP, who: ['fumiko', 'hana'] },
  peru: { mod: PE, who: ['rosa', 'killa', 'inti'] },
  korea: { mod: KO, who: ['minho', 'jun', 'seoyeon'] },
  france: { mod: FR, who: ['lea', 'theo', 'odette'] },
  israel: { mod: IL, who: ['avi', 'tamar', 'eitan', 'ima', 'abba'] },
};
export const FAM_OF = {};
for (const f in FAMS) for (const w of Object.keys(FAMS[f].mod.people)) FAM_OF[w] = f;
const RIG_B = new Set(['peru', 'korea', 'france', 'israel']); // these modules know 'wave' and 'bow'
export function heightOf(who) {
  const f = FAM_OF[who]; const p = f && FAMS[f].mod.people[who];
  return (p && (p.H || p.h)) || 300;
}
export function isKid(who) { const f = FAM_OF[who]; const p = f && FAMS[f].mod.people[who]; return !!(p && p.kid); }
export function drawWho(ctx, who, o) {
  const f = FAM_OF[who]; if (!f) return;
  let pose = o.pose || 'stand';
  if ((pose === 'wave' || pose === 'bow') && !RIG_B.has(f)) pose = pose === 'wave' ? 'happy' : 'sing';
  FAMS[f].mod.drawPerson(ctx, who, { ...o, pose });
}

// ---------------------------------------------------------------- light and props
export function glow(ctx, x, y, r, rgb, a) {
  if (a <= 0.003 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
export function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
// a phone, centre (x, y), height s. on 0..1 screen light; buzz 0..1 shake; warm 0..1 (blue screen -> gold call)
export function drawPhone(ctx, x, y, s, t, on = 1, buzz = 0, warm = 0, rot = 0) {
  const w = s * 0.52;
  ctx.save();
  ctx.translate(x + (buzz ? Math.sin(t * 90) * s * 0.04 * buzz : 0), y); ctx.rotate(rot + (buzz ? Math.sin(t * 70) * 0.06 * buzz : 0));
  if (on > 0.01) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    glow(ctx, 0, 0, s * 1.6, warm > 0.5 ? '255,200,120' : '120,170,255', 0.35 * on);
    ctx.restore();
  }
  rrect(ctx, -w / 2, -s / 2, w, s, s * 0.1); ctx.fillStyle = '#15161d'; ctx.fill();
  rrect(ctx, -w / 2 + s * 0.05, -s / 2 + s * 0.06, w - s * 0.1, s * 0.88, s * 0.06);
  const c0 = [80 + 175 * warm, 120 + 90 * warm, 255 - 140 * warm];
  ctx.fillStyle = `rgba(${c0[0] | 0},${c0[1] | 0},${c0[2] | 0},${0.25 + 0.75 * on})`; ctx.fill();
  if (on > 0.2) { // notification rows or a call bar
    ctx.fillStyle = `rgba(255,255,255,${0.55 * on})`;
    for (let i = 0; i < 3; i++) ctx.fillRect(-w / 2 + s * 0.1, -s * 0.3 + i * s * 0.14, (w - s * 0.2) * (0.5 + 0.5 * hash(i + Math.floor(t * 2))), s * 0.06);
  }
  ctx.restore();
}
// a glowing letter (envelope), centre (x, y), width s
export function drawLetter(ctx, x, y, s, rot, a) {
  if (a <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, 0, 0, s * 1.3, '255,205,120', 0.45); ctx.restore();
  ctx.fillStyle = '#fff3d6'; ctx.fillRect(-s / 2, -s * 0.33, s, s * 0.66);
  ctx.strokeStyle = '#d9a23a'; ctx.lineWidth = Math.max(0.6, s * 0.05);
  ctx.beginPath(); ctx.moveTo(-s / 2, -s * 0.33); ctx.lineTo(0, s * 0.06); ctx.lineTo(s / 2, -s * 0.33); ctx.stroke();
  ctx.fillStyle = '#c8402e'; ctx.beginPath(); ctx.arc(0, s * 0.05, s * 0.08, 0, TAU); ctx.fill();
  ctx.restore();
}
export function heart(ctx, x, y, s) {
  ctx.beginPath(); ctx.moveTo(x, y + s * 0.35);
  ctx.bezierCurveTo(x - s * 0.9, y - s * 0.2, x - s * 0.4, y - s * 0.85, x, y - s * 0.35);
  ctx.bezierCurveTo(x + s * 0.4, y - s * 0.85, x + s * 0.9, y - s * 0.2, x, y + s * 0.35); ctx.closePath();
}
export function archPath(ctx, x, y, w, h) {
  const l = x - w / 2, top = y - h / 2, r = w / 2;
  ctx.moveTo(l, y + h / 2); ctx.lineTo(l, top + r); ctx.arc(x, top + r, r, Math.PI, 0); ctx.lineTo(l + w, y + h / 2); ctx.closePath();
}

// ---------------------------------------------------------------- window portraits
// The family seen inside its own arched window, waist up, lit by what they hold.
const ROOM = { us: '#6b3a2a', brazil: '#2f7a5a', oman: '#2a2f5e', japan: '#5d4a36', peru: '#7a3a2a', korea: '#5f5878', france: '#2c3a66', israel: '#1c2a5a' };
// cast: [{who, dx (-1..1 across the window), pose, phone (0..1), talk, facing, back}]
export function windowPortrait(ctx, fam, t, cast, o = {}) {
  const wn = windows[fam]; if (!wn) return;
  const { x, y, w, h } = wn;
  const dawn = o.dawn ?? 1, warmA = o.light ?? 1;
  ctx.save();
  ctx.beginPath(); archPath(ctx, x, y, w * 0.9, h * 0.93); ctx.clip();
  // the room behind them
  const g = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2);
  g.addColorStop(0, ROOM[fam]); g.addColorStop(1, '#120c10');
  ctx.fillStyle = g; ctx.fillRect(x - w, y - h, w * 2, h * 2);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  glow(ctx, x, y - h * 0.1, h * 0.8, '255,200,120', 0.35 * warmA);
  glow(ctx, x - w * 0.6, y - h * 0.4, h * 0.6, '255,190,140', 0.25 * dawn);
  ctx.restore();
  const sorted = cast.slice().sort((a, b) => (b.back ? 1 : 0) - (a.back ? 1 : 0));
  for (const c of sorted) {
    const Hh = heightOf(c.who), k = c.back ? 1.25 : 1.15;
    const s = (h * k) / (isKid(c.who) || c.who === 'biscuit' ? Hh : Hh * 0.8);
    const px = x + (c.dx || 0) * w * 0.32, top = y - h * (c.back ? 0.42 : 0.3);
    const feet = top + Hh * s;
    drawWho(ctx, c.who, { x: px, y: feet, scale: s, t: t + (c.dx || 0) * 3, talk: c.talk || 0, pose: c.pose || 'stand', facing: c.facing || 1 });
    if (c.phone > 0.01) {
      const fy = top + Hh * s * (isKid(c.who) ? 0.2 : 0.16); // about the face
      const pfx = px + (c.facing || 1) * w * 0.14;
      drawPhone(ctx, pfx, fy + h * 0.2, h * 0.17, t, c.phone, c.buzz || 0, c.warm || 0, (c.facing || 1) * -0.2);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      glow(ctx, px, fy, h * 0.3, c.warm > 0.5 ? '255,200,130' : '140,180,255', 0.3 * c.phone);
      ctx.restore();
    }
  }
  ctx.restore();
}
