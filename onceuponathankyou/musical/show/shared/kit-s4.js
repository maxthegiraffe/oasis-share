// kit-s4.js: small helpers shared by scenes 10, 11 and 12 (camera keys, cue word timing, easing, glows).
// Everything is a pure function of its inputs (scenes stay seekable).

export const W = 1920, H = 1080, TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const easeIO = (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const ramp = (t, a, d = 1) => smooth(a, a + d, t);
/** 0 -> 1 -> 0 window: up over `up` s from a, down over `dn` s ending at b */
export const win = (t, a, b, up = 0.6, dn = 0.6) => Math.min(smooth(a, a + up, t), 1 - smooth(b - dn, b, t));
export function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
export function noise1(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i) * (1 - u) + hash(i + 1) * u; }
export function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
}
export const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

// ---------------------------------------------------------------- cues
// Find lines by their text; estimate when a word inside a line is said (by its character position).
export function cueKit(stage) {
  const L = stage.lines;
  const test = (re, l) => (re instanceof RegExp ? re.test(l.text) : l.text.toLowerCase().includes(String(re).toLowerCase()));
  const find = (re, who, after = -1) => L.find((l) => l.t0 > after && (!who || (Array.isArray(who) ? who.includes(l.who) : l.who === who)) && test(re, l)) || null;
  const all = (pred) => L.filter(pred);
  function wordT(line, word, frac = 0) {
    if (!line) return null;
    const i = line.text.toLowerCase().indexOf(String(word).toLowerCase());
    const k = i < 0 ? frac : (i + frac * String(word).length) / Math.max(1, line.text.length);
    return line.t0 + (line.t1 - line.t0) * k;
  }
  /** time a word is said, searching all lines (optionally by speaker); fallback if missing */
  function when(word, who, fallback = 0, after = -1) { const l = find(word, who, after); return l ? wordT(l, word) : fallback; }
  return { find, all, wordT, when, lines: L };
}

// ---------------------------------------------------------------- camera
// keys: [{t, x, y, z}] sorted by t. Between keys the camera eases (in/out); before/after it holds.
// A small breathing drift keeps it alive on holds.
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
  if (drift) { c.x += Math.sin(t * 0.21) * 10 * drift / c.z; c.y += Math.sin(t * 0.17 + 1) * 6 * drift / c.z; c.z *= 1 + 0.012 * drift * Math.sin(t * 0.13); }
  return c;
}
/** build keys from shots [{t, x, y, z, move}] : each shot is reached at its t, moving for `move` s before it */
export function shotsToKeys(shots, defMove = 2.2) {
  const keys = [];
  const s = shots.slice().sort((a, b) => a.t - b.t);
  for (let i = 0; i < s.length; i++) {
    const sh = s[i], prev = keys[keys.length - 1];
    const mv = sh.move ?? defMove;
    if (prev) {
      const start = Math.max(prev.t, sh.t - mv);
      if (start > prev.t + 1e-3) keys.push({ t: start, x: prev.x, y: prev.y, z: prev.z });
    }
    keys.push({ t: sh.t, x: sh.x, y: sh.y, z: sh.z ?? 1 });
  }
  return keys;
}
export function applyCam(ctx, c) { ctx.translate(W / 2, H / 2); ctx.scale(c.z, c.z); ctx.translate(-c.x, -c.y); }
/** the visible world rect for a camera */
export const viewOf = (c) => [c.x - W / 2 / c.z, c.y - H / 2 / c.z, c.x + W / 2 / c.z, c.y + H / 2 / c.z];
export const inView = (V, x0, y0, x1, y1) => x1 > V[0] && x0 < V[2] && y1 > V[1] && y0 < V[3];

// ---------------------------------------------------------------- drawing helpers
export function glow(ctx, x, y, r, col, a = 1) {
  if (a <= 0.003 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col(a)); g.addColorStop(1, col(0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
export const rgbaF = (r, g, b) => (a) => `rgba(${r},${g},${b},${a})`;
export function archPath(ctx, x, y, w, h) { // centre x,y; arched top
  const r = w / 2, top = y - h / 2, bot = y + h / 2;
  ctx.moveTo(x - r, bot); ctx.lineTo(x - r, top + r); ctx.arc(x, top + r, r, Math.PI, 0); ctx.lineTo(x + r, bot); ctx.closePath();
}
export function star(ctx, x, y, R, n = 5, inner = 0.45, rot = -Math.PI / 2) {
  for (let i = 0; i < n * 2; i++) { const a = rot + (i * Math.PI) / n, r = i % 2 ? R * inner : R; i ? ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  ctx.closePath();
}
/** a word drawn in light (system fonts only) */
export function lightWord(ctx, text, x, y, size, a, { font = 'italic 600 SIZEpx Baskerville, Georgia, serif', col = '255,214,140', blur = 18 } = {}) {
  if (a <= 0.01) return;
  ctx.save();
  ctx.font = font.replace('SIZE', Math.round(size)); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.globalAlpha = a; ctx.shadowColor = `rgba(${col},0.95)`; ctx.shadowBlur = blur;
  ctx.fillStyle = `rgba(${col},1)`; ctx.fillText(text, x, y);
  ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,250,235,0.85)'; ctx.fillText(text, x, y);
  ctx.restore();
}
/** draw a person with a temporary alpha (and optional flip-turn squash k: 1 normal .. -1 mirrored) */
export function withAlpha(ctx, a, fn) { if (a <= 0.003) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); }

// ---------------------------------------------------------------- poses over time
// poseTrack(base, [{a, b, pose}]) -> (t) => {pose} or {from, to, k} while changing (0.4 s blends).
// Later windows win over earlier ones.
export function poseTrack(base, wins, d = 0.4) {
  const bs = [...new Set(wins.flatMap((w) => [w.a, w.b]))].sort((a, b) => a - b);
  const at = (t) => { let p = base; for (const w of wins) if (t >= w.a && t < w.b) p = w.pose; return p; };
  return (t) => {
    const to = at(t); let tb = null;
    for (const b of bs) { if (b > t) break; if (b > t - d) tb = b; }
    if (tb == null) return { pose: to };
    const from = at(tb - 1e-4);
    return from === to ? { pose: to } : { from, to, k: (t - tb) / d };
  };
}
/** draw a person in a pose track state; rig-b families blend, the others cross-fade */
export function drawPosed(ctx, mod, who, o, P) {
  if (!P.from) { mod.drawPerson(ctx, who, { ...o, pose: P.pose }); return; }
  if (mod.people[who] && mod.people[who].key) { mod.drawPerson(ctx, who, { ...o, pose: { from: P.from, to: P.to, k: smooth(0, 1, P.k) } }); return; }
  const a = ctx.globalAlpha, k = smooth(0, 1, P.k);
  ctx.globalAlpha = a * (1 - k); mod.drawPerson(ctx, who, { ...o, pose: P.from });
  ctx.globalAlpha = a * k; mod.drawPerson(ctx, who, { ...o, pose: P.to });
  ctx.globalAlpha = a;
}
