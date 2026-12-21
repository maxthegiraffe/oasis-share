// figure-rig.js: the body every people module shares (peru, korea, france, israel).
// It knows poses, proportions, breathing and blinking, and turns one person into a list of flat parts
// (polygons with a colour and a pattern key). Each family module paints those parts in its own art style.
// Everything is a pure function of (spec, pose, t): no state, so scenes can seek.
//
// Local units: pixels at scale 1, feet on y = 0, y grows down, the person faces +x.

export const POSES = ['stand', 'sit', 'walk', 'point', 'hug', 'lookUp', 'sad', 'happy', 'sing', 'kneel',
  'sitFloor', 'wave', 'bow'];

const TAU = Math.PI * 2;

export function hash(s) {
  let h = 2166136261;
  for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return (h >>> 0) / 4294967296;
}

// Small seeded generator (mulberry32): same seed, same numbers, every frame.
export function rng(seed) {
  let a = Math.floor(seed * 4294967296) >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const dirOf = a => [Math.sin(a), Math.cos(a)]; // angle from straight down, + swings toward the facing side
const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];
const lerp = (a, b, k) => a + (b - a) * k;

// ---------- pose table ----------
// Arm and leg angles are world angles from straight down (+ toward facing). [back, front].
function poseParams(pose, t, sp, seed) {
  const s = Math.sin, c = Math.cos;
  const P = {
    lean: 0, tilt: 0, bounce: 0, sway: true, drop: 0,
    arms: [[-0.12, -0.06], [0.12, 0.06]],
    legs: [[-0.04, -0.04], [0.04, 0.04]],
    eyes: 'open', brow: 'n', smile: 0.45, look: [0.15, 0], hand: ['mitt', 'mitt'],
  };
  const idle = s(t * 1.1 + seed * 7) * 0.04;
  switch (pose) {
    case 'walk': {
      const f = sp.kid ? 1.5 : sp.old ? 0.85 : 1.1;
      const ph = t * TAU * f;
      const A = sp.kid ? 0.42 : sp.old ? 0.24 : 0.34;
      const leg = q => [A * s(q), A * s(q) - 0.65 * Math.max(0, c(q))];
      P.legs = [leg(ph), leg(ph + Math.PI)];
      P.arms = [[-0.85 * A * s(ph), -0.85 * A * s(ph) + 0.25], [0.85 * A * s(ph), 0.85 * A * s(ph) + 0.25]];
      P.lean = 0.05; P.sway = false; P.smile = 0.5;
      P.bounce = Math.abs(s(ph)) * 0.012 * sp.H;
      break;
    }
    case 'sit':
      P.legs = [[1.5, 0.05], [1.45, 0]];
      P.arms = [[0.32, 1.3], [0.36, 1.38]];
      P.lean = -0.03; P.sway = false;
      break;
    case 'sitFloor':
      P.legs = [[1.32, 1.85], [1.22, 1.78]];
      P.arms = [[0.4, 0.95], [0.45, 1.0]];
      P.lean = 0.02; P.sway = false;
      break;
    case 'point':
      P.arms = [[-0.1, 0], [1.95 + s(t * 2) * 0.04, 1.97 + s(t * 2) * 0.04]];
      P.lean = 0.04; P.tilt = -0.06; P.look = [0.45, -0.1]; P.smile = 0.5; P.hand = ['mitt', 'point'];
      P.brow = 'up';
      break;
    case 'hug':
      P.arms = [[0.95, 2.0], [0.85, 2.15]];
      P.lean = 0.1; P.tilt = 0.06; P.eyes = 'happy'; P.smile = 0.9;
      P.bounce = -Math.abs(s(t * 1.4)) * 0.004 * sp.H;
      break;
    case 'lookUp':
      P.tilt = -0.38; P.lean = -0.06;
      P.arms = [[-0.22, -0.1], [0.28, 0.6]];
      P.eyes = 'up'; P.brow = 'up'; P.smile = 0.3; P.look = [0.1, -0.6];
      break;
    case 'sad':
      P.lean = 0.12; P.tilt = 0.3; P.drop = 0.05;
      P.arms = [[0.04, 0.12], [0.07, 0.16]];
      P.eyes = 'down'; P.brow = 'sad'; P.smile = -0.65; P.look = [0.05, 0.5];
      break;
    case 'happy': {
      const w = s(t * TAU * 1.2) * 0.12;
      P.arms = [[-2.35 - w, -2.65 - w], [2.35 + w, 2.65 + w]];
      P.bounce = Math.abs(s(t * TAU * 0.9)) * 0.03 * sp.H * (sp.old ? 0.4 : 1);
      P.eyes = 'happy'; P.brow = 'up'; P.smile = 1;
      break;
    }
    case 'sing':
      P.lean = -0.04; P.tilt = -0.13 + s(t * 1.3) * 0.05;
      P.arms = [[0.62, 2.35], [0.75 + s(t * 1.1) * 0.12, 2.45 + s(t * 1.1) * 0.15]];
      P.eyes = 'soft'; P.brow = 'up'; P.smile = 0.6;
      break;
    case 'kneel':
      P.legs = [[0.04, -1.5], [1.56, 0.02]];
      P.lean = 0.2; P.tilt = 0.12; P.sway = false;
      P.arms = [[0.75 + idle, 1.15 + idle], [0.88 - idle, 1.25 - idle]];
      P.eyes = 'down'; P.look = [0.25, 0.45]; P.smile = 0.5;
      break;
    case 'wave': {
      const w = s(t * TAU * 1.7) * 0.38;
      P.arms = [[-0.12, -0.06], [2.55, 2.95 + w]];
      P.eyes = 'open'; P.smile = 0.9; P.brow = 'up';
      break;
    }
    case 'bow':
      P.lean = 0.95; P.tilt = 0.25; P.sway = false;
      P.arms = [[0.04, 0.04], [0.08, 0.08]];
      P.eyes = 'soft'; P.smile = 0.3;
      break;
    default: // stand
      P.arms = [[-0.12 - idle, -0.05 - idle], [0.12 + idle, 0.05 + idle]];
  }
  return P;
}

// ---------- the rig: joints for one frame ----------
export function rig(sp, pose, t, talk = 0) {
  const seed = hash(sp.key);
  const H = sp.H, kid = !!sp.kid;
  const R = H * (kid ? 0.125 : 0.088);           // head radius: kids have big heads
  const legLen = H * (kid ? 0.36 : 0.45);
  const neckLen = H * (kid ? 0.012 : 0.024);
  const T0 = H - legLen - 2 * R - neckLen;          // torso length, hip to neck
  const L1 = legLen * 0.5, L2 = legLen * 0.5;
  const U = H * (kid ? 0.145 : 0.165), Lo = H * (kid ? 0.135 : 0.16);
  const sw = H * (kid ? 0.105 : sp.sex === 'm' ? 0.118 : 0.102) * (sp.wide || 1);
  const hw = H * (kid ? 0.085 : sp.sex === 'm' ? 0.082 : 0.092) * (sp.wide || 1);
  const armR = H * (kid ? 0.036 : 0.029), legR = H * (kid ? 0.044 : 0.036);
  const shoeH = H * 0.022;

  const P = poseParams(pose, t, sp, seed);
  const breath = Math.sin(TAU * t / (sp.old ? 4.2 : 3.4) + seed * 6);
  const T = T0 * (1 + 0.013 * breath) * (1 - P.drop);
  const lean = P.lean + (sp.stoop || 0);
  const out = 0.025 * breath;
  P.arms[0][0] -= out; P.arms[0][1] -= out; P.arms[1][0] += out; P.arms[1][1] += out;

  // legs from a hip at the origin, then ground the lowest point
  const legs = P.legs.map(([a1, a2], i) => {
    const hip = [(i ? 1 : -1) * hw * 0.45, 0];
    const knee = add(hip, dirOf(a1), L1);
    const ankle = add(knee, dirOf(a2), L2);
    return { hip, knee, ankle, a1, a2 };
  });
  let ext = legR * 0.8;
  for (const l of legs) ext = Math.max(ext, l.ankle[1] + shoeH, l.knee[1] + legR * 0.9);
  const sx = P.sway ? Math.sin(t * 0.8 + seed * 9) * 0.005 * H : 0;
  const hip = [sx, -ext - P.bounce];
  for (const l of legs) for (const k of ['hip', 'knee', 'ankle']) l[k] = add(l[k], hip);

  const up = [Math.sin(lean), -Math.cos(lean)];
  const perp = [Math.cos(lean), Math.sin(lean)];
  const neck = add(hip, up, T);
  const arms = P.arms.map(([u, l], i) => {
    const sh = add(add(neck, up, -T * 0.11 - P.drop * T), perp, (i ? 1 : -1) * sw * 0.8);
    const elbow = add(sh, dirOf(u), U);
    const hand = add(elbow, dirOf(l), Lo);
    return { sh, elbow, hand, u, l, kind: P.hand[i] };
  });
  const ha = lean * (pose === 'bow' ? 1 : 0.55) + P.tilt + Math.sin(t * 0.6 + seed * 5) * 0.025;
  const neckTop = add(neck, up, neckLen);
  const head = add(neckTop, [Math.sin(ha), -Math.cos(ha)], R * 0.92);

  // blink: every few seconds, seeded per person
  const per = 3.1 + seed * 2.6;
  const ph = (t + seed * 17) % per;
  let eyeOpen = ph < 0.16 ? Math.abs(ph - 0.08) / 0.08 : 1;
  if (P.eyes === 'soft') eyeOpen *= 0.55;

  return {
    sp, pose, t, H, R, kid, T, lean, up, perp, hip, neck, neckTop, head, ha, legs, arms,
    armR, legR, shoeH, sw, hw, L1, L2, U, Lo, seed,
    face: {
      eyes: P.eyes, brow: P.brow, smile: P.smile, look: P.look, eyeOpen,
      talk: Math.max(0, Math.min(1, talk || 0)),
    },
  };
}

// ---------- geometry helpers ----------
export function ellipse(cx, cy, rx, ry, rot = 0, n = 24, a0 = 0, a1 = TAU) {
  const pts = [], c = Math.cos(rot), s = Math.sin(rot);
  const full = Math.abs(a1 - a0 - TAU) < 1e-6;
  const m = full ? n : n + 1;
  for (let i = 0; i < m; i++) {
    const a = a0 + (a1 - a0) * i / n;
    const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    pts.push([cx + x * c - y * s, cy + x * s + y * c]);
  }
  return pts;
}

export function capsule(p0, p1, r0, r1, n = 7) {
  const a = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
  const pts = [];
  for (let i = 0; i <= n; i++) { const q = a - Math.PI / 2 + Math.PI * i / n; pts.push([p1[0] + Math.cos(q) * r1, p1[1] + Math.sin(q) * r1]); }
  for (let i = 0; i <= n; i++) { const q = a + Math.PI / 2 + Math.PI * i / n; pts.push([p0[0] + Math.cos(q) * r0, p0[1] + Math.sin(q) * r0]); }
  return pts;
}

function hull(points) {
  const p = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], hi = [];
  for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
  return lo.slice(0, -1).concat(hi.slice(0, -1));
}

// Trace a polygon; smooth = rounded through the midpoints.
export function trace(ctx, pts, smooth = true) {
  const n = pts.length;
  if (!smooth || n < 3) {
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    return;
  }
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const m0 = mid(pts[n - 1], pts[0]);
  ctx.moveTo(m0[0], m0[1]);
  for (let i = 0; i < n; i++) { const p = pts[i], m = mid(p, pts[(i + 1) % n]); ctx.quadraticCurveTo(p[0], p[1], m[0], m[1]); }
  ctx.closePath();
}

// Map head-local points (units of R, origin head centre, y down) to the figure.
export function headMap(r) {
  const c = Math.cos(r.ha), s = Math.sin(r.ha), R = r.R, [hx, hy] = r.head;
  return ([x, y]) => [hx + (x * c - y * s) * R, hy + (x * s + y * c) * R];
}

// Face anchor points in figure space, for the styles to paint features.
export function faceAnchors(r) {
  const m = headMap(r);
  const k = r.kid;
  const fx = 0.14, ey = k ? 0.14 : 0.06, ex = k ? 0.37 : 0.34;
  return {
    map: m,
    eyeL: m([fx - ex, ey]), eyeR: m([fx + ex, ey]),
    browL: m([fx - ex, ey - 0.3]), browR: m([fx + ex, ey - 0.3]),
    mouth: m([fx + 0.02, k ? 0.52 : 0.5]),
    nose: m([fx + 0.06, k ? 0.36 : 0.3]),
    cheekL: m([fx - ex - 0.1, ey + 0.27]), cheekR: m([fx + ex + 0.08, ey + 0.27]),
    eyeR0: r.R * (k ? 0.13 : 0.1),
    rot: r.ha, R: r.R,
  };
}

// ---------- parts ----------
// Each part: {id, pts, fill, kind, pat?, pat2?, smooth}. A part with id 'FACE' marks where features go.
export function buildParts(r) {
  const sp = r.sp, H = r.H, parts = [];
  const push = (id, pts, fill, kind, extra = {}) => parts.push({ id, pts, fill, kind, smooth: true, ...extra });
  const hm = headMap(r);
  const hpoly = list => list.map(hm);
  const sleeve = sp.sleeve || sp.top;
  const topPat = sp.topPat, sleevePat = sp.sleevePat ?? sp.topPat;
  const skirtKind = ['skirt', 'pollera', 'longskirt', 'dress'].includes(sp.bottomKind);

  // torso local -> figure
  const tmap = ([x, y]) => [r.hip[0] + r.perp[0] * x - r.up[0] * y, r.hip[1] + r.perp[1] * x - r.up[1] * y];
  const T = r.T, sw = r.sw, hw = r.hw;

  // 1. hair behind the head
  const hb = hairBack(sp);
  for (const [i, poly] of hb.entries()) push('hairBack' + i, hpoly(poly.pts), poly.fill || sp.hair, 'hair', { pat: poly.pat });
  if (sp.hat && sp.hat.kind === 'tichel') push('tichelTail', hpoly([[-0.7, -0.2], [-1.25, 0.2], [-1.35, 1.5], [-1.0, 1.7], [-0.75, 0.6]]), sp.hat.color, 'hat', { pat: sp.hat.pat });

  // 2. back arm
  armParts(r, 0, push, sleeve, sleevePat, sp);

  // 3. legs (back then front)
  for (let i = 0; i < 2; i++) {
    const l = r.legs[i];
    const legFill = skirtKind ? (sp.legs || sp.skin) : sp.bottom;
    const shinFill = sp.bottomKind === 'shorts' ? (sp.legs || sp.skin) : legFill;
    push('thigh' + i, capsule(l.hip, l.knee, r.legR * 1.12, r.legR), legFill, skirtKind ? 'skin' : 'cloth', { pat: skirtKind ? null : sp.bottomPat });
    push('shin' + i, capsule(l.knee, l.ankle, r.legR, r.legR * 0.85), shinFill, skirtKind || sp.bottomKind === 'shorts' ? 'skin' : 'cloth', { pat: skirtKind ? null : sp.bottomPat });
    const shinDir = [l.ankle[0] - l.knee[0], l.ankle[1] - l.knee[1]];
    const len = Math.hypot(...shinDir) || 1;
    const sd = [shinDir[0] / len, shinDir[1] / len];
    const fwd = [sd[1], -sd[0]];
    const kidF = r.kid ? 1.15 : 1;
    const c = add(add(l.ankle, fwd, H * 0.024 * kidF), sd, r.shoeH * 0.45);
    push('shoe' + i, ellipse(c[0], c[1], H * 0.047 * kidF, r.shoeH * 0.95 * kidF, Math.atan2(fwd[1], fwd[0]), 14), sp.shoes, 'shoe');
  }

  // 4. skirt / pollera / dress skirt
  if (skirtKind) {
    const flare = sp.bottomKind === 'pollera' ? 2.9 : sp.bottomKind === 'longskirt' ? 2.0 : 2.2;
    const hemK = sp.bottomKind === 'pollera' ? 0.55 : sp.bottomKind === 'longskirt' ? 0.75 : sp.bottomKind === 'dress' ? 0.15 : 0.1;
    const pts = [tmap([-hw * 1.05, -T * 0.32]), tmap([hw * 1.05, -T * 0.32]), tmap([-hw * 1.15, 0]), tmap([hw * 1.15, 0])];
    for (const l of r.legs) {
      const hem = [lerp(l.knee[0], l.ankle[0], hemK), lerp(l.knee[1], l.ankle[1], hemK)];
      pts.push(add(l.knee, [1, 0], r.legR * 1.7), add(l.knee, [-1, 0], r.legR * 1.7));
      pts.push(add(hem, [1, 0], r.legR * flare), add(hem, [-1, 0], r.legR * flare));
    }
    const fill = sp.bottomKind === 'dress' ? sp.top : sp.bottom;
    push('skirt', hull(pts), fill, 'cloth', { pat: sp.bottomPat, hemBand: true });
  }

  // 5. neck, torso
  push('neck', capsule(add(r.neck, r.up, -T * 0.06), r.neckTop, r.R * 0.26, r.R * 0.26, 5), sp.skin, 'skin');
  const long = { coat: 0.16, cardigan: 0.1, puffer: 0.06, hoodie: 0.04, dress: 0 }[sp.topKind] ?? 0.02;
  const bot = r.legR * 0.5 + H * long;
  const puff = sp.topKind === 'puffer' ? 1.12 : 1;
  const torso = [
    [-sw * 0.5, -T - 1], [sw * 0.5, -T - 1], [sw * puff, -T + sw * 0.32], [sw * 0.93 * puff, -T * 0.55],
    [hw * 1.08 * puff, -T * 0.08], [hw * 1.12 * puff, bot], [-hw * 1.12 * puff, bot], [-hw * 1.08 * puff, -T * 0.08],
    [-sw * 0.93 * puff, -T * 0.55], [-sw * puff, -T + sw * 0.32],
  ].map(tmap);
  push('torso', torso, sp.top, 'cloth', { pat: topPat, pat2: sp.top2 });

  // open front (cardigan over shirt), hoodie pocket, collars
  if (sp.topKind === 'cardigan' || sp.topKind === 'coat') {
    push('shirtFront', [[-sw * 0.28, -T - 0.5], [sw * 0.28, -T - 0.5], [sw * 0.16, bot - 2], [-sw * 0.16, bot - 2]].map(tmap),
      sp.shirt || '#f4efe4', 'cloth', { pat: sp.shirtPat, pat2: sp.shirt2 });
    push('placketL', [[-sw * 0.34, -T], [-sw * 0.22, -T], [-sw * 0.1, bot], [-sw * 0.24, bot]].map(tmap), sp.top2 || sp.top, 'cloth');
    push('placketR', [[sw * 0.22, -T], [sw * 0.34, -T], [sw * 0.24, bot], [sw * 0.1, bot]].map(tmap), sp.top2 || sp.top, 'cloth');
  }
  if (sp.collar) {
    push('collarL', [[-sw * 0.42, -T - 2], [-sw * 0.02, -T + sw * 0.08], [-sw * 0.3, -T + sw * 0.32]].map(tmap), sp.collar, 'cloth', { smooth: false });
    push('collarR', [[sw * 0.42, -T - 2], [sw * 0.02, -T + sw * 0.08], [sw * 0.3, -T + sw * 0.32]].map(tmap), sp.collar, 'cloth', { smooth: false });
  }
  if (sp.topKind === 'hoodie') {
    push('hood', ellipse(...tmap([-sw * 0.05, -T + sw * 0.08]), sw * 0.62, sw * 0.24, r.lean, 16), sp.top2 || sp.top, 'cloth');
    push('pocket', [[-sw * 0.5, -T * 0.32], [sw * 0.5, -T * 0.32], [sw * 0.66, -T * 0.06], [-sw * 0.66, -T * 0.06]].map(tmap), sp.top2 || sp.top, 'cloth', { smooth: false });
  }
  for (const a of sp.acc || []) accParts(a, r, tmap, push, sp);

  // 6. head: ears, face, features, front hair, beard, hat, glasses
  const earsHidden = sp.hat && ['chullo', 'giraffe', 'tichel'].includes(sp.hat.kind) || ['long', 'bob'].includes(sp.hairStyle);
  if (!earsHidden) {
    push('earL', hpoly(ellipse(-0.93, 0.12, 0.17, 0.21, 0, 10)), sp.skin, 'skin');
    push('earR', hpoly(ellipse(0.99, 0.12, 0.15, 0.2, 0, 10)), sp.skin, 'skin');
  }
  const fw = r.kid ? 1.0 : 0.88, fh = r.kid ? 0.95 : 1.02;
  push('face', hpoly(ellipse(0.02, 0.04, fw, fh, 0, 28)), sp.skin, 'skin');
  if (sp.beard) push('beard', hpoly(beardPoly(sp.beard)), sp.beardColor || sp.hair, 'hair');
  parts.push({ id: 'FACE' });
  for (const [i, poly] of hairFront(sp, r.kid).entries()) push('hairFront' + i, hpoly(poly), sp.hair, 'hair');
  const lift = sp.hat?.lift || 0;
  if (sp.hat) for (const [i, h] of hatParts(sp.hat).entries()) push('hat' + i, hpoly(h.pts.map(([px, py]) => [px, py - lift])), h.fill || sp.hat.color, h.kind || 'hat', { pat: h.pat, pat2: sp.hat.color2, smooth: h.smooth ?? true });
  if (sp.glasses) parts.push({ id: 'glasses', kind: 'glasses', fill: sp.glasses });

  // 7. front arm
  armParts(r, 1, push, sleeve, sleevePat, sp);
  return parts;
}

function armParts(r, i, push, sleeve, pat, sp) {
  const a = r.arms[i];
  const puff = sp.topKind === 'puffer' ? 1.25 : 1;
  push('upper' + i, capsule(a.sh, a.elbow, r.armR * 1.15 * puff, r.armR * puff), sleeve, 'cloth', { pat });
  push('lower' + i, capsule(a.elbow, a.hand, r.armR * puff, r.armR * 0.92 * puff), sleeve, 'cloth', { pat });
  const hr = r.armR * 1.22;
  const d = [a.hand[0] - a.elbow[0], a.hand[1] - a.elbow[1]], L = Math.hypot(...d) || 1;
  const u = [d[0] / L, d[1] / L];
  if (a.kind === 'point') {
    const tip = add(a.hand, u, hr * 2.4);
    push('hand' + i, capsule(add(a.hand, u, hr * 0.2), tip, hr, hr * 0.38, 6), sp.skin, 'skin');
  } else {
    const c = add(a.hand, u, hr * 0.55);
    push('hand' + i, ellipse(c[0], c[1], hr * 1.12, hr * 0.92, Math.atan2(u[1], u[0]), 12), sp.skin, 'skin');
  }
}

// ---------- hair, hats, beards, accessories (head-local, units of R) ----------
function capHair(top = 1.08, line = -0.42, sides = 0.15, bumps = 0, side = 0) {
  const pts = [];
  const n = 22;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * (1.02 + 0.96 * i / n);   // left side, over the top, to the right side
    const rr = top + (bumps ? Math.abs(Math.sin(a * bumps)) * 0.13 : 0);
    pts.push([Math.cos(a) * rr * 1.0, Math.sin(a) * rr - 0.02]);
  }
  pts.push([1.02, sides], [0.86, -0.02]);
  // hairline (fringe) from right to left; side shifts the part
  pts.push([0.55, line + 0.06 + side * 0.1], [0.15 + side * 0.2, line - 0.02], [-0.3, line + 0.04 - side * 0.12], [-0.8, -0.02]);
  pts.push([-1.02, sides]);
  return pts;
}

function hairFront(sp, kid) {
  const st = sp.hairStyle;
  if (sp.hat && ['chullo', 'giraffe', 'tichel'].includes(sp.hat.kind)) {
    if (st === 'braids' || st === 'long' || st === 'bob') return [[[-0.95, -0.25], [0.95, -0.25], [0.8, -0.05], [0.4, -0.2], [-0.2, -0.12], [-0.85, 0.05]]];
    return [];
  }
  switch (st) {
    case 'bun': return [capHair(1.07, -0.48, 0.12)];
    case 'long': return [capHair(1.1, -0.5, 0.35, 0, 1)];
    case 'bob': return [capHair(1.1, -0.42, 0.4, 0, 0)];
    case 'braids': return [capHair(1.08, -0.5, 0.2)];
    case 'messy': return [capHair(1.06, kid ? -0.4 : -0.45, 0.1, 5)];
    case 'neat': return [capHair(1.08, -0.5, 0.05, 0, 1.5)];
    case 'short': return [capHair(1.05, -0.62, 0.0, 0, 0.5)];
    case 'balding': return [
      [[-1.02, 0.15], [-1.06, -0.35], [-0.75, -0.62], [-0.62, -0.4], [-0.8, 0.0]],
      [[1.02, 0.15], [1.06, -0.35], [0.8, -0.6], [0.68, -0.38], [0.86, 0.0]],
    ];
    default: return [];
  }
}

function hairBack(sp) {
  const st = sp.hairStyle, out = [];
  if (st === 'bun') out.push({ pts: ellipse(-0.62, -0.88, 0.42, 0.38, -0.4, 16) });
  if (st === 'long') out.push({ pts: [[-1.15, -0.4], [-1.2, 0.8], [-1.05, 1.95], [-0.2, 2.15], [0.9, 2.0], [1.12, 0.8], [1.12, -0.4], [0, -1.15]] });
  if (st === 'bob') out.push({ pts: [[-1.12, -0.4], [-1.16, 0.55], [-1.0, 0.95], [0.95, 0.95], [1.12, 0.55], [1.1, -0.4], [0, -1.15]] });
  if (st === 'braids') {
    for (const sx of [-1, 1]) {
      const pts = [];
      // a braid is a column of beads; draw it as one wavy outline
      for (let k = 0; k <= 10; k++) pts.push([sx * (0.86 + 0.08 * Math.sin(k * 1.7)) + 0.07 * sx, 0.1 + k * 0.2]);
      for (let k = 10; k >= 0; k--) pts.push([sx * (0.86 + 0.08 * Math.sin(k * 1.7 + 1.6)) - 0.2 * sx, 0.1 + k * 0.2]);
      out.push({ pts });
      out.push({ pts: ellipse(sx * 0.82, 2.2, 0.17, 0.1, 0, 8), fill: sp.ribbon || '#e8b400' });
    }
  }
  return out;
}

function beardPoly(kind) {
  if (kind === 'full') return [[0.92, 0.05], [0.86, 0.6], [0.55, 1.08], [0.05, 1.32], [-0.45, 1.12], [-0.8, 0.62], [-0.88, 0.05],
    [-0.62, 0.3], [-0.25, 0.36], [0.12, 0.33], [0.5, 0.36], [0.72, 0.28]];
  return [[0.9, 0.1], [0.8, 0.62], [0.45, 0.95], [0.04, 1.08], [-0.4, 0.94], [-0.74, 0.6], [-0.84, 0.1],
    [-0.6, 0.36], [-0.2, 0.4], [0.15, 0.38], [0.5, 0.4], [0.7, 0.33]];
}

function hatParts(h) {
  const out = [];
  if (h.kind === 'chullo') {
    out.push({ pts: [[-0.98, 0.05], [-0.92, 0.82], [-0.62, 0.62], [-0.68, -0.1]], pat: 'chulloFlap' });
    out.push({ pts: [[0.98, 0.05], [0.96, 0.82], [0.66, 0.62], [0.7, -0.1]], pat: 'chulloFlap' });
    const dome = ellipse(0.02, -0.1, 1.14, 1.12, 0, 22, Math.PI, TAU);
    dome.push([1.12, 0.05], [-1.1, 0.05]);
    out.push({ pts: dome, pat: 'chullo' });
    out.push({ pts: [[-1.12, -0.32], [1.14, -0.32], [1.12, -0.12], [-1.1, -0.12]], pat: 'band', fill: h.color2, smooth: false });
    out.push({ pts: ellipse(-0.9, 1.05, 0.13, 0.15, 0, 8), fill: h.color2 });
    out.push({ pts: ellipse(0.96, 1.05, 0.13, 0.15, 0, 8), fill: h.color2 });
    out.push({ pts: [[-0.79, 0.72], [-0.86, 0.72], [-0.93, 0.98], [-0.87, 0.98]], fill: h.color2, smooth: false });
    out.push({ pts: [[0.8, 0.72], [0.87, 0.72], [0.98, 0.98], [0.92, 0.98]], fill: h.color2, smooth: false });
    out.push({ pts: ellipse(0.05, -1.3, 0.24, 0.22, 0, 12), fill: h.color2 });
  }
  if (h.kind === 'giraffe') {
    out.push({ pts: [[-0.5, -0.9], [-1.25, -1.05], [-1.45, -0.72], [-0.85, -0.6]] });
    out.push({ pts: [[0.55, -0.9], [1.3, -1.05], [1.5, -0.72], [0.9, -0.6]] });
    out.push({ pts: [[-0.42, -0.95], [-0.5, -1.5], [-0.34, -1.5], [-0.24, -0.98]], smooth: false });
    out.push({ pts: [[0.32, -0.98], [0.44, -1.52], [0.6, -1.5], [0.52, -0.95]], smooth: false });
    out.push({ pts: ellipse(-0.43, -1.56, 0.16, 0.14, 0, 10), fill: h.color2 });
    out.push({ pts: ellipse(0.53, -1.58, 0.16, 0.14, 0, 10), fill: h.color2 });
    const dome = ellipse(0.02, -0.12, 1.14, 1.1, 0, 22, Math.PI * 0.94, TAU + Math.PI * 0.06);
    out.push({ pts: dome, pat: 'spots' });
    out.push({ pts: [[-1.12, -0.24], [1.15, -0.24], [1.12, -0.04], [-1.1, -0.04]], fill: h.color3 || h.color, smooth: false });
  }
  if (h.kind === 'kippah') {
    out.push({ pts: ellipse(-0.12, -0.9, 0.56, 0.34, -0.18, 16, Math.PI * 1.05, Math.PI * 1.95).concat([[0.4, -0.95], [-0.62, -0.72]]), pat: h.pat });
  }
  if (h.kind === 'tichel') {
    const dome = ellipse(0.0, -0.12, 1.16, 1.14, 0, 22, Math.PI * 0.97, TAU + Math.PI * 0.03);
    dome.push([0.9, -0.3], [0.3, -0.48], [-0.5, -0.4], [-1.0, -0.1]);
    out.push({ pts: dome, pat: h.pat });
    out.push({ pts: ellipse(-0.98, -0.3, 0.34, 0.28, 0.4, 12), fill: h.color2 });
    out.push({ pts: [[-1.1, -0.42], [1.13, -0.42], [1.1, -0.26], [-1.08, -0.26]], fill: h.color2, smooth: false });
  }
  return out;
}

function accParts(a, r, tmap, push, sp) {
  const T = r.T, sw = r.sw;
  if (a === 'manta') {
    // a woven shawl over the shoulders, knotted at the chest
    push('manta', [[-sw * 1.12, -T + sw * 0.25], [-sw * 0.5, -T - 3], [sw * 0.5, -T - 3], [sw * 1.12, -T + sw * 0.25],
      [sw * 1.0, -T * 0.6], [sw * 0.1, -T * 0.55], [-sw * 1.0, -T * 0.6]].map(tmap), sp.manta, 'cloth', { pat: 'manta', pat2: sp.manta2 });
    push('knot', ellipse(...tmap([sw * 0.05, -T * 0.6]), sw * 0.16, sw * 0.13, 0, 10), sp.manta2, 'cloth');
  }
  if (a === 'headphones') {
    const c = tmap([0, -T + 2]);
    push('phonesBand', ellipse(c[0], c[1] - r.R * 0.02, r.R * 0.62, r.R * 0.3, r.lean, 18, 0.05, Math.PI - 0.05)
      .concat(ellipse(c[0], c[1] - r.R * 0.02, r.R * 0.5, r.R * 0.18, r.lean, 18, Math.PI - 0.05, 0.05)), sp.accColor, 'acc', { smooth: false });
    push('phoneL', ellipse(...tmap([-r.R * 0.62, -T + 4]), r.R * 0.2, r.R * 0.25, 0, 10), sp.accColor, 'acc');
    push('phoneR', ellipse(...tmap([r.R * 0.62, -T + 4]), r.R * 0.2, r.R * 0.25, 0, 10), sp.accColor, 'acc');
  }
  if (a === 'scarf') {
    push('scarf', [[-sw * 0.7, -T - 2], [sw * 0.7, -T - 2], [sw * 0.6, -T + sw * 0.4], [-sw * 0.6, -T + sw * 0.4]].map(tmap), sp.scarf, 'cloth', { pat: sp.scarfPat });
    push('scarfEnd', [[sw * 0.1, -T + sw * 0.3], [sw * 0.42, -T + sw * 0.3], [sw * 0.5, -T * 0.55], [sw * 0.2, -T * 0.58]].map(tmap), sp.scarf, 'cloth', { pat: sp.scarfPat });
  }
  if (a === 'pearls') {
    for (let k = 0; k < 9; k++) {
      const q = Math.PI * (0.12 + 0.76 * k / 8);
      const p = tmap([Math.cos(q) * sw * 0.42, -T + sw * 0.12 + Math.sin(q) * sw * 0.32]);
      push('pearl' + k, ellipse(p[0], p[1], r.R * 0.07, r.R * 0.07, 0, 6), '#f6f1e6', 'acc');
    }
  }
  if (a === 'tzitzit') {
    for (const sx of [-1, 1]) for (let k = 0; k < 2; k++) {
      const x = sx * (r.hw * 0.95 + k * 3);
      push('tz' + sx + k, [[x - 1.1, -r.T * 0.05], [x + 1.1, -r.T * 0.05], [x + 1.4 * sx + 1.1, r.H * 0.07], [x + 1.4 * sx - 1.1, r.H * 0.07]].map(tmap), '#f7f3ea', 'acc', { smooth: false });
    }
  }
  if (a === 'belt') {
    push('belt', [[-r.hw * 1.1, -T * 0.06], [r.hw * 1.1, -T * 0.06], [r.hw * 1.12, T * 0.02], [-r.hw * 1.12, T * 0.02]].map(tmap), sp.beltColor, 'cloth', { smooth: false, pat: 'band' });
  }
  if (a === 'quilt') {
    for (let k = 1; k <= 4; k++) {
      const y = -T + T * k * 0.22;
      push('q' + k, [[-sw * 1.05, y - 1.2], [sw * 1.05, y - 1.2], [sw * 1.05, y + 1.2], [-sw * 1.05, y + 1.2]].map(tmap), sp.top2, 'acc', { smooth: false });
    }
  }
}

// ---------- a warm, simple face (vector) ----------
// Styles pass their own inks. Drawn in head-local units (R = 1). The mouth opens only when talk > 0.
export function paintFace(ctx, r, o = {}) {
  const f = r.face, k = r.kid;
  const ink = o.ink || '#2b1d18', lw = o.lw || 0.075;
  const fx = 0.14, ey = k ? 0.14 : 0.06, ex = k ? 0.37 : 0.34;
  const er = k ? 0.135 : 0.1;
  const lx = f.look[0] * 0.05, ly = f.look[1] * 0.05;
  ctx.save();
  ctx.translate(r.head[0], r.head[1]);
  ctx.rotate(r.ha);
  ctx.scale(r.R, r.R);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  if (o.blush) {
    ctx.fillStyle = o.blush;
    for (const x of [fx - ex - 0.1, fx + ex + 0.08]) { ctx.beginPath(); ctx.ellipse(x, ey + 0.28, 0.15, 0.1, 0, 0, TAU); ctx.fill(); }
  }
  // eyes
  ctx.fillStyle = ink; ctx.strokeStyle = ink; ctx.lineWidth = lw;
  for (const x of [fx - ex, fx + ex]) {
    const cx = x + lx, cy = ey + ly;
    if (f.eyes === 'happy') {
      ctx.beginPath(); ctx.arc(x, ey + er * 0.5, er * 1.05, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    } else if (f.eyeOpen < 0.22) {
      ctx.beginPath(); ctx.moveTo(x - er, ey + 0.02); ctx.quadraticCurveTo(x, ey + er * 0.6, x + er, ey + 0.02); ctx.stroke();
    } else {
      const open = f.eyes === 'down' ? Math.min(f.eyeOpen, 0.7) : f.eyeOpen;
      ctx.beginPath(); ctx.ellipse(cx, cy + er * (1 - open) * 0.5, er * 0.85, er * 1.15 * open, 0, 0, TAU); ctx.fill();
      if (o.shine !== false && open > 0.45) {
        ctx.fillStyle = o.shineColor || '#fffaf0';
        ctx.beginPath(); ctx.arc(cx - er * 0.3, cy - er * 0.35, er * 0.32, 0, TAU); ctx.fill();
        ctx.fillStyle = ink;
      }
      if (f.eyes === 'soft' || f.eyes === 'down') {
        ctx.beginPath(); ctx.moveTo(x - er * 1.1, cy - er * 0.2); ctx.quadraticCurveTo(x, cy - er * 0.75, x + er * 1.1, cy - er * 0.2); ctx.stroke();
      }
    }
  }
  // brows
  ctx.strokeStyle = o.browInk || ink; ctx.lineWidth = lw * (o.browW || 1.1);
  for (const [i, x] of [fx - ex, fx + ex].entries()) {
    const by = ey - (k ? 0.34 : 0.28) - (f.brow === 'up' ? 0.06 : 0);
    const inner = i === 0 ? 1 : -1;  // direction toward the nose
    ctx.beginPath();
    if (f.brow === 'sad') {
      ctx.moveTo(x - inner * er * 1.1, by + 0.05); ctx.lineTo(x + inner * er * 1.0, by - 0.06);
    } else {
      ctx.moveTo(x - er * 1.1, by + 0.03); ctx.quadraticCurveTo(x, by - 0.07, x + er * 1.1, by + 0.03);
    }
    ctx.stroke();
  }
  if (r.sp.old) {
    ctx.lineWidth = lw * 0.6; ctx.strokeStyle = o.noseInk || ink; ctx.globalAlpha = 0.55;
    for (const [x, sgn] of [[fx - ex - er * 1.5, -1], [fx + ex + er * 1.5, 1]]) {
      ctx.beginPath(); ctx.moveTo(x, ey - 0.04); ctx.quadraticCurveTo(x + sgn * 0.06, ey + 0.04, x, ey + 0.1); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  // nose for grown-ups
  if (!k && o.nose !== false) {
    ctx.lineWidth = lw * 0.8; ctx.strokeStyle = o.noseInk || ink;
    ctx.beginPath(); ctx.moveTo(fx + 0.0, 0.29); ctx.quadraticCurveTo(fx + 0.08, 0.35, fx + 0.16, 0.29); ctx.stroke();
  }
  // mouth
  const my = k ? 0.52 : 0.52, mx = fx + 0.02;
  if (f.talk > 0.02) {
    const w = 0.17 + 0.06 * f.talk, h = 0.05 + 0.24 * f.talk;
    ctx.fillStyle = o.mouthIn || '#7a2e2e';
    ctx.beginPath();
    ctx.moveTo(mx - w, my - h * 0.25);
    ctx.quadraticCurveTo(mx, my - h * 0.45 + f.smile * 0.02, mx + w, my - h * 0.25);
    ctx.quadraticCurveTo(mx + w * 0.9, my + h, mx, my + h);
    ctx.quadraticCurveTo(mx - w * 0.9, my + h, mx - w, my - h * 0.25);
    ctx.fill();
    if (h > 0.12) {
      ctx.fillStyle = o.tongue || '#e0837a';
      ctx.beginPath(); ctx.ellipse(mx, my + h * 0.7, w * 0.55, h * 0.28, 0, Math.PI, TAU); ctx.fill();
    }
  } else {
    const w = 0.15 + Math.max(0, f.smile) * 0.05;
    ctx.strokeStyle = o.mouthInk || ink; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(mx - w, my); ctx.quadraticCurveTo(mx, my + f.smile * 0.2, mx + w, my); ctx.stroke();
  }
  // glasses
  if (r.sp.glasses) {
    ctx.strokeStyle = r.sp.glasses; ctx.lineWidth = lw * 0.8;
    for (const x of [fx - ex, fx + ex]) { ctx.beginPath(); ctx.arc(x, ey, 0.22, 0, TAU); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(fx - ex + 0.22, ey - 0.03); ctx.quadraticCurveTo(fx, ey - 0.1, fx + ex - 0.22, ey - 0.03); ctx.stroke();
  }
  ctx.restore();
}

// Common entry used by the family modules: resolves who, sets up the transform, returns the rig.
export function personRig(people, who, o) {
  const sp = typeof who === 'string' ? people[who] : who;
  if (!sp) return null;
  return rig(sp, o.pose || 'stand', o.t || 0, o.talk || 0);
}

export function figureBounds(parts, pad = 8) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of parts) if (p.pts) for (const [x, y] of p.pts) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  return { x0: x0 - pad, y0: y0 - pad, x1: x1 + pad, y1: y1 + pad };
}
