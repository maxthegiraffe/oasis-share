// rig-b.js: the shared body rig for the Peru, Korea, France and Israel family modules.
// It turns a person spec + pose + time into a list of flat shapes (limbs, ellipses, polygons, a face)
// in the person's LOCAL space: feet at (0, 0), y down (so the head is at about y = -h), +x = the way
// the person faces. Each family module paints that list in its own art style.
//
// Pure function of time: everything comes from t and the person's seed, so scenes can seek.
// Poses: stand, sit, walk, point, hug, lookUp, sad, happy, sing, kneel (plus wave, bow).
// A pose may also be a blend: {from: "stand", to: "point", k: 0.4}.

export const TAU = Math.PI * 2;
export const POSES = ['stand', 'sit', 'walk', 'point', 'hug', 'lookUp', 'sad', 'happy', 'sing', 'kneel', 'wave', 'bow'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k];
const dirA = a => [Math.sin(a), Math.cos(a)];           // a = 0 straight down, a = PI/2 forward (+x)

export function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
export function seedOf(str) { let h = 7; for (const c of str) h = (h * 31 + c.charCodeAt(0)) % 100003; return (h % 1000) / 37; }

// Give every person in a family its key and a stable seed.
export function defineFamily(people) {
  for (const [key, p] of Object.entries(people)) { p.key = key; if (p.seed == null) p.seed = seedOf(key); }
  return people;
}

// Deterministic blinking: about every 3 to 5 s, 0.16 s long. Returns 0 (open) .. 1 (shut).
export function blinkAt(t, seed) {
  const per = 3.1 + 2.2 * hash(seed * 3.7);
  const u = (((t + seed * 5.3) % per) + per) % per;
  return u < 0.16 ? Math.sin((u / 0.16) * Math.PI) : 0;
}

// Two-bone IK. bend +1 puts the joint on the +x side of a downward chain (knees forward).
function ik(a, b, L1, L2, bend) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const d = Math.max(1e-4, Math.hypot(dx, dy));
  const reach = L1 + L2 - 1e-3;
  const dd = Math.min(d, reach);
  const ang = Math.atan2(dy, dx);
  const A = Math.acos(clamp((L1 * L1 + dd * dd - L2 * L2) / (2 * L1 * dd), -1, 1));
  const tt = ang - bend * A;
  const j = [a[0] + Math.cos(tt) * L1, a[1] + Math.sin(tt) * L1];
  const end = d > reach ? [a[0] + (dx / d) * reach, a[1] + (dy / d) * reach] : b;
  return [j, end];
}

export function props(spec) {
  const H = spec.h, kid = !!spec.kid, th = spec.thick || 1;
  const r = H * (kid ? 0.118 : 0.084);
  const neck = H * (kid ? 0.018 : 0.02);
  const leg = H * (kid ? 0.40 : 0.455);
  const torso = H - leg - neck - r * 2.02;
  const shW = H * 0.105 * (spec.broad || 1);
  return {
    H, kid, r, neck, leg, torso, shW,
    hipW: shW * (spec.hipsK || (kid ? 0.66 : 0.62)),
    upper: H * (kid ? 0.14 : 0.165), fore: H * (kid ? 0.13 : 0.155),
    thigh: leg * 0.5, shin: leg * 0.5,
    armW: H * (kid ? 0.05 : 0.042) * th, legW: H * (kid ? 0.062 : 0.055) * th,
    handR: H * (kid ? 0.03 : 0.025), footL: H * (kid ? 0.065 : 0.058), footH: H * (kid ? 0.03 : 0.024),
  };
}

// ---------- poses ----------
function rawPose(name, spec, P, t) {
  const s = spec.seed, st = spec.stoop || 0, kid = !!spec.kid, old = st > 0;
  const br = Math.sin((t * TAU) / (kid ? 2.6 : 3.4) + s);
  const idle = Math.sin(t * 0.83 + s * 1.7), idle2 = Math.sin(t * 0.53 + s * 2.9);
  const fy = -P.footH * 0.5;
  const R = {
    hipX: idle * P.H * 0.004, hipY: fy - P.leg * 0.995, lean: st * 0.13 + idle2 * 0.012,
    headRot: st * 0.1 + Math.sin(t * 0.61 + s) * 0.04,
    lookX: 0.35 + 0.3 * Math.sin(t * 0.37 + s), lookY: st * 0.15 + 0.15 * Math.sin(t * 0.29 + s * 2),
    expr: 'smile', shDrop: 0, backArmFront: 0, br,
    fB: [-P.hipW * 0.9, fy], fF: [P.hipW * 0.9, fy], kB: null, kF: null,
    aF: { a: 0.12 + 0.03 * br, b: 0.14 }, aB: { a: -0.1 - 0.03 * br, b: 0.16 },
  };
  switch (name) {
    case 'walk': {
      const cad = kid ? 1.0 : old ? 0.62 : 0.8;
      const ph = t * TAU * cad + s;
      const stride = P.leg * (old ? 0.17 : 0.25);
      const lift = P.leg * (old ? 0.06 : 0.1);
      const foot = (p, side) => [R.hipX * 0 + side * P.hipW * 0.25 + Math.sin(p) * stride, fy - Math.pow(Math.max(0, Math.cos(p)), 1.5) * lift];
      R.fF = foot(ph, 1); R.fB = foot(ph + Math.PI, -1);
      R.hipX = 0;
      R.hipY = fy - P.leg * (0.955 + 0.03 * Math.abs(Math.cos(ph)));
      R.lean += 0.05;
      R.headRot += Math.sin(ph * 2) * 0.02;
      R.aF = { a: -0.42 * Math.sin(ph), b: 0.3 };
      R.aB = { a: 0.42 * Math.sin(ph), b: 0.3 };
      R.lookX = 0.55; R.lookY = st * 0.1;
      break;
    }
    case 'point':
      R.aF = { a: 1.95 + 0.06 * Math.sin(t * 2.1 + s), b: -0.05 };
      R.lean += 0.03; R.lookX = 0.8; R.lookY = -0.2; R.headRot -= 0.05;
      break;
    case 'hug': {
      const rock = Math.sin(t * 1.6 + s);
      R.aF = { a: 1.45 + 0.05 * rock, b: -0.75 };
      R.aB = { a: 1.15 + 0.05 * rock, b: -0.55 };
      R.backArmFront = 1; R.lean += 0.09 + rock * 0.03; R.headRot += 0.12;
      R.expr = 'hug';
      break;
    }
    case 'lookUp':
      R.headRot = -0.38 + Math.sin(t * 0.5 + s) * 0.04; R.lookY = -0.9; R.lookX = 0.3 + 0.3 * Math.sin(t * 0.4 + s);
      R.lean -= 0.07 + st * 0.08; R.aF = { a: 0.22, b: 0.3 }; R.aB = { a: -0.12, b: 0.2 };
      R.expr = 'wonder';
      break;
    case 'sad': {
      const sb = Math.sin((t * TAU) / 4.5 + s);
      R.lean += 0.12; R.headRot = 0.3 + 0.03 * sb; R.lookY = 0.8; R.lookX = 0.1;
      R.shDrop = P.H * (0.012 + 0.004 * sb); R.hipY += P.leg * 0.01;
      R.aF = { a: 0.03, b: 0.06 }; R.aB = { a: -0.03, b: 0.06 };
      R.expr = 'sad';
      break;
    }
    case 'happy': {
      const ph = t * TAU * 1.3 + s;
      const b = Math.abs(Math.sin(ph));
      if (kid) {
        const hop = Math.max(0, Math.sin(ph)) * P.leg * 0.08;
        R.fB = [R.fB[0], fy - hop]; R.fF = [R.fF[0], fy - hop]; R.hipY -= hop;
      } else R.hipY += P.leg * 0.04 * b;
      const up = old ? 1.75 : 2.45;
      R.aF = { a: up + 0.15 * Math.sin(ph), b: 0.25 }; R.aB = { a: -up - 0.15 * Math.sin(ph), b: -0.25 };
      R.headRot -= 0.06; R.expr = 'happy';
      break;
    }
    case 'sing': {
      const sw = Math.sin(t * TAU * 0.5 + s);
      R.hipX += sw * P.H * 0.01; R.lean = sw * 0.04 + st * 0.08;
      const lift = 0.15 * Math.sin(t * TAU * 0.5 + 1 + s);
      R.aF = { a: 1.2 + lift, b: -0.35 }; R.aB = { a: -1.2 - lift, b: 0.35 };
      R.headRot = -0.14 + sw * 0.06; R.lookY = -0.3; R.expr = 'sing';
      break;
    }
    case 'wave': {
      const w = Math.sin(t * TAU * 1.6 + s);
      R.aF = { a: 2.5, b: 0.45 + 0.35 * w }; R.expr = 'happy'; R.lookX = 0.7;
      break;
    }
    case 'bow':
      R.lean = 0.55 + st * 0.1; R.headRot = 0.25; R.lookY = 0.8; R.aF = { a: 0.35, b: 0.1 }; R.aB = { a: 0.2, b: 0.1 };
      R.hipX -= P.H * 0.03; R.expr = 'smile';
      break;
    case 'sit': {
      const swing = kid ? Math.sin(t * 2.6 + s) * P.shin * 0.12 : 0;
      R.hipY = -P.shin - P.footH * 0.6; R.hipX = -P.thigh * 0.35;
      R.kF = [R.hipX + P.thigh * 0.92, R.hipY - P.thigh * 0.06];
      R.kB = [R.hipX + P.thigh * 0.8 - P.hipW * 0.3, R.hipY - P.thigh * 0.03];
      R.fF = [R.kF[0] + swing, fy]; R.fB = [R.kB[0] - swing * 0.7, fy];
      R.aF = { target: [R.hipX + P.thigh * 0.62, R.hipY - P.H * 0.03] };
      R.aB = { target: [R.hipX + P.thigh * 0.48, R.hipY - P.H * 0.025] };
      R.lean = -0.02 + st * 0.1 + idle2 * 0.015;
      break;
    }
    case 'kneel': {
      R.hipX = 0;
      const kneeB = [R.hipX - P.hipW * 0.25, -P.legW * 0.45];
      R.hipY = kneeB[1] - P.thigh * 0.97;
      R.fF = [R.hipX + P.thigh * 0.85, fy];
      R.fB = [R.hipX - P.shin * 0.85, -P.legW * 0.3];
      [R.kF] = ik([R.hipX + P.hipW * 0.3, R.hipY], R.fF, P.thigh, P.shin, 1);
      R.kB = kneeB;
      R.aF = { target: [R.kF[0] - P.H * 0.01, R.kF[1] - P.H * 0.03] };
      R.aB = { target: [R.hipX + P.thigh * 0.7, R.hipY - P.torso * 0.32 + Math.sin(t * 1.1 + s) * P.H * 0.006] };
      R.lean = 0.1 + st * 0.08; R.headRot = 0.12; R.lookY = 0.4; R.expr = 'calm';
      break;
    }
    default: break; // stand
  }
  return R;
}

function finalize(R, spec, P) {
  const lean = R.lean;
  const hip = [R.hipX, R.hipY];
  const up = [Math.sin(lean), -Math.cos(lean)], side = [Math.cos(lean), Math.sin(lean)];
  const hipB = add(hip, side, -P.hipW * 0.75), hipF = add(hip, side, P.hipW * 0.75);
  const neck = add(hip, up, P.torso);
  const shU = P.torso - P.H * 0.014 - R.shDrop + R.br * P.H * 0.0025;
  const shc = add(hip, up, shU);
  const shF = add(shc, side, P.shW * 0.86), shB = add(shc, side, -P.shW * 0.86);
  const hl = lean + (spec.stoop || 0) * 0.35;
  const head = add(neck, [Math.sin(hl), -Math.cos(hl)], P.neck + P.r * 0.95);
  const leg = (h, k, f) => (k ? [k, f] : ik(h, f, P.thigh, P.shin, 1));
  const [kB, fB] = leg(hipB, R.kB, R.fB);
  const [kF, fF] = leg(hipF, R.kF, R.fF);
  const arm = (sh, A) => {
    if (A.target) return ik(sh, A.target, P.upper, P.fore, -1);
    const e = add(sh, dirA(A.a + lean * 0.5), P.upper);
    return [e, add(e, dirA(A.a + A.b + lean * 0.5), P.fore)];
  };
  const [eF, hF] = arm(shF, R.aF);
  const [eB, hB] = arm(shB, R.aB);
  return {
    hip, neck, shc, shU, shF, shB, hipB, hipF, kB, kF, fB, fF, eF, hF, eB, hB, head, up, side, lean,
    headRot: R.headRot + lean * 0.4, lookX: R.lookX, lookY: R.lookY, expr: R.expr,
    backArmFront: R.backArmFront, br: R.br,
  };
}

function lerpDeep(a, b, k) {
  if (typeof a === 'number') return lerp(a, b, k);
  if (Array.isArray(a)) return a.map((v, i) => lerpDeep(v, b[i], k));
  if (a && typeof a === 'object') { const o = {}; for (const key in a) o[key] = lerpDeep(a[key], b[key], k); return o; }
  return k < 0.5 ? a : b;
}

export function skeleton(spec, P, pose, t) {
  if (pose && typeof pose === 'object') {
    const k = clamp(pose.k ?? 1, 0, 1);
    const a = finalize(rawPose(pose.from || 'stand', spec, P, t), spec, P);
    const b = finalize(rawPose(pose.to || 'stand', spec, P, t), spec, P);
    const e = k * k * (3 - 2 * k);
    return lerpDeep(a, b, e);
  }
  return finalize(rawPose(pose || 'stand', spec, P, t), spec, P);
}

// ---------- shapes ----------
const ell = (x, y, rx, ry, rot, fill, part, extra) => ({ k: 'ell', x, y, rx, ry, rot, fill, part, ...extra });
const poly = (pts, fill, part, extra) => ({ k: 'poly', pts, fill, part, ...extra });
const limb = (pts, w, fill, part, extra) => ({ k: 'limb', pts, w, fill, part, ...extra });

function hull(points) {
  const p = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], hi = [];
  for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
  return lo.slice(0, -1).concat(hi.slice(0, -1));
}

// Hair cap over the top of the head (head-local, r = head radius).
function hairCap(r, o = {}) {
  const back = o.back ?? 0.4, front = o.front ?? -0.15, R = o.R ?? 1.07;
  const a0 = Math.PI - back, a1 = TAU + front, N = 30, pts = [];
  for (let i = 0; i <= N; i++) {
    const a = a0 + ((a1 - a0) * i) / N;
    let rr = r * R;
    if (o.bump) rr += r * o.bump * Math.abs(Math.sin((i / N) * Math.PI * (o.bumpN || 9)));
    if (o.spikes && i % 3 === 1 && i > 2 && i < N - 1) rr += r * o.spikes;
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
  }
  const fr = (o.fringe ?? -0.42) * r, M = 9;
  for (let i = 1; i < M; i++) {
    const u = i / M;
    const x = lerp(r * 0.9, -r * 0.5, u);
    let y = fr + (o.swoop || 0) * r * (u - 0.5);
    if (o.spikes) y += i % 2 ? r * 0.13 : -r * 0.02;
    if (o.bump) y += r * o.bump * 0.9 * Math.abs(Math.sin(u * Math.PI * 4));
    pts.push([x, y]);
  }
  pts.push([-r * 0.72, r * (o.side ?? 0.05)]);
  return pts;
}

function domeArc(r, R, aFrom, aTo, yCut, n = 20) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const a = aFrom + ((aTo - aFrom) * i) / n; pts.push([Math.cos(a) * r * R, Math.sin(a) * r * R]); }
  if (yCut != null) { pts.push([pts[pts.length - 1][0], yCut * r]); pts.push([pts[0][0], yCut * r]); }
  return pts;
}

function headParts(spec, P, face) {
  const r = P.r, Hh = spec.hair || {}, hc = Hh.color || '#222', skin = spec.skin, hat = spec.hat || {};
  const back = [], front = [];
  // --- behind the body ---
  if (Hh.style === 'long') back.push(poly([[-r * 1.02, -r * 0.4], [-r * 1.14, r * 0.9], [-r * 1.08, r * 2.35], [-r * 0.2, r * 2.5], [r * 0.5, r * 2.1], [r * 0.92, r * 0.7], [r * 0.95, -r * 0.4], [0, -r * 1.1]], hc, 'hair'));
  if (Hh.style === 'braids') {
    back.push(poly([[-r * 1.0, -r * 0.3], [-r * 1.08, r * 0.9], [-r * 0.5, r * 1.1], [r * 0.6, r * 0.9], [r * 0.9, -r * 0.3], [0, -r * 1.0]], hc, 'hair'));
    back.push(limb([[-r * 0.9, r * 0.3], [-r * 1.02, r * 1.2], [-r * 0.95, r * 2.0]], r * 0.3, hc, 'hair', { braid: 1 }));
  }
  if (Hh.style === 'bun') back.push(ell(-r * 0.6, -r * 0.78, r * 0.44, r * 0.4, 0, hc, 'hair'));
  if (Hh.style === 'pigtail') back.push(ell(-r * 1.05, r * 0.32, r * 0.3, r * 0.22, 0.5, hc, 'hair'), ell(-r * 0.86, r * 0.22, r * 0.1, r * 0.1, 0, hat.c3 || '#e8a0a8', 'tie'));
  if (hat.kind === 'tichel') {
    back.push(limb([[-r * 0.95, -r * 0.1], [-r * 1.18, r * 0.55], [-r * 1.08, r * 1.15]], r * 0.22, hat.color, 'hat'));
    back.push(limb([[-r * 0.9, -r * 0.05], [-r * 0.98, r * 0.6], [-r * 0.82, r * 1.05]], r * 0.2, hat.color, 'hat'));
  }
  if (hat.kind === 'chullo') {
    back.push(limb([[-r * 0.86, r * 0.62], [-r * 0.92, r * 1.25]], r * 0.07, hat.c2, 'hat'), ell(-r * 0.92, r * 1.3, r * 0.12, r * 0.14, 0, hat.c3 || hat.c2, 'hat'));
    back.push(poly([[-r * 0.98, -r * 0.2], [-r * 1.06, r * 0.5], [-r * 0.78, r * 0.72], [-r * 0.55, r * 0.05]], hat.color, 'hat', { sharp: 1 }));
  }
  // --- the head ---
  front.push(ell(-r * 0.9, r * 0.1, r * 0.2, r * 0.26, 0, skin, 'skin'));
  front.push(ell(0, 0, r * 0.98, r * 1.02, 0, skin, 'skin', { head: 1 }));
  if (spec.beard) {
    const L = spec.beardLen || 1;
    front.push(poly([[-r * 0.86, -r * 0.05], [-r * 0.82, r * 0.55 * L], [-r * 0.32, r * 1.08 * L], [r * 0.15, r * 1.28 * L], [r * 0.62, r * 1.0 * L], [r * 0.96, r * 0.4], [r * 0.93, r * 0.05], [r * 0.72, r * 0.3], [r * 0.35, r * 0.66], [-r * 0.05, r * 0.64], [-r * 0.5, r * 0.32], [-r * 0.62, -r * 0.02]], spec.beard, 'beard'));
  }
  front.push(face);
  // --- hair on top ---
  const cap = {
    short: { back: 0.55, front: -0.12, fringe: -0.55, side: 0.1 },
    bun: { back: 0.35, front: -0.05, fringe: -0.5, bump: Hh.curly ? 0.07 : 0, bumpN: 11 },
    messy: { back: 0.5, front: 0.05, fringe: -0.32, spikes: 0.2 },
    neat: { back: 0.5, front: -0.05, fringe: -0.38, swoop: 0.35 },
    curly: { back: 0.5, front: -0.05, fringe: -0.45, bump: 0.12, bumpN: 12 },
    long: { back: 0.6, front: 0.1, fringe: -0.4, swoop: -0.25 },
    braids: { back: 0.5, front: 0.05, fringe: -0.35 },
    pigtail: { back: 0.5, front: 0.05, fringe: -0.3 },
  }[Hh.style];
  if (cap && hat.kind !== 'tichel') front.push(poly(hairCap(r, cap), hc, 'hair', { sharp: Hh.style === 'messy' ? 1 : 0 }));
  // --- hats ---
  if (hat.kind === 'chullo') {
    front.push(poly(domeArc(r, 1.12, Math.PI + 0.12, TAU - 0.12, -0.2), hat.color, 'hat', { pat: 'stripes', pc: [hat.color, hat.color, hat.c3 || hat.c2], pp: r * 0.3 }));
    front.push(poly([[-r * 1.12, -r * 0.5], [r * 1.12, -r * 0.5], [r * 1.12, -r * 0.14], [-r * 1.12, -r * 0.14]], hat.color, 'band', { sharp: 1, pat: 'zigzag', pc: [hat.c2] }));
    front.push(ell(r * 0.04, -r * 1.28, r * 0.28, r * 0.26, 0, hat.c2, 'pompom'));
  }
  if (hat.kind === 'giraffe') {
    for (const [bx, tx] of [[-0.38, -0.48], [0.32, 0.4]]) {
      front.push(limb([[bx * r, -r * 0.85], [tx * r, -r * 1.48]], r * 0.17, hat.color, 'hat'));
      front.push(ell(tx * r, -r * 1.55, r * 0.17, r * 0.16, 0, hat.c2, 'hat'));
    }
    front.push(ell(-r * 1.08, -r * 0.42, r * 0.3, r * 0.14, -0.55, hat.color, 'hat'));
    front.push(ell(r * 1.04, -r * 0.48, r * 0.28, r * 0.13, 0.55, hat.color, 'hat'));
    front.push(poly(domeArc(r, 1.12, Math.PI + 0.15, TAU - 0.15, -0.3), hat.color, 'hat', { pat: 'spots', pc: [hat.c2] }));
    front.push(poly([[-r * 1.12, -r * 0.5], [r * 1.12, -r * 0.5], [r * 1.1, -r * 0.18], [-r * 1.1, -r * 0.18]], hat.c3 || hat.color, 'band', { sharp: 0 }));
  }
  if (hat.kind === 'kippah') {
    const pts = [];
    for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 - 0.85 + (1.35 * i) / 14; pts.push([Math.cos(a) * r * 1.06, Math.sin(a) * r * 1.06]); }
    for (let i = 14; i >= 0; i--) { const a = -Math.PI / 2 - 0.85 + (1.35 * i) / 14; pts.push([Math.cos(a) * r * 0.9 - r * 0.02, Math.sin(a) * r * 0.86]); }
    front.push(poly(pts, hat.color, 'kippah', { pat: hat.c2 ? 'stripes' : null, pc: [hat.c2], pp: r * 0.16 }));
  }
  if (hat.kind === 'tichel') {
    front.push(ell(-r * 0.98, -r * 0.12, r * 0.26, r * 0.22, 0, hat.color, 'hat'));
    const pts = domeArc(r, 1.12, Math.PI - 0.3, TAU - 0.3, null, 24);
    pts.push([r * 0.86, -r * 0.42], [r * 0.2, -r * 0.55], [-r * 0.45, -r * 0.4], [-r * 0.85, r * 0.05]);
    front.push(poly(pts, hat.color, 'scarf', { pat: 'dots', pc: [hat.c2] }));
  }
  if (hat.kind === 'goggles') {
    front.push(limb([[-r * 1.02, -r * 0.45], [0, -r * 0.74], [r * 1.0, -r * 0.6]], r * 0.17, hat.color, 'hat'));
    front.push(poly([[-r * 0.12, -r * 0.86], [r * 0.95, -r * 0.82], [r * 0.98, -r * 0.42], [-r * 0.1, -r * 0.44]], hat.color, 'hat'));
    front.push(poly([[-r * 0.04, -r * 0.8], [r * 0.88, -r * 0.77], [r * 0.9, -r * 0.48], [-r * 0.03, -r * 0.5]], hat.c2, 'lens'));
    front.push(ell(r * 0.2, -r * 0.7, r * 0.14, r * 0.05, -0.2, 'rgba(255,255,255,0.85)', 'glare'));
  }
  return { back, front };
}

export function buildFigure(spec, o = {}) {
  const t = o.t || 0, talk = clamp(o.talk || 0, 0, 1);
  const P = props(spec);
  const S = skeleton(spec, P, o.pose || 'stand', t);
  const expr = o.expr || S.expr;
  const r = P.r, T = spec.top || { kind: 'sweater', color: '#888' }, B = spec.bottom || { kind: 'pants', color: '#555' };
  const skin = spec.skin;
  const puffer = T.kind === 'puffer';
  const sw = P.shW * (puffer ? 1.12 : 1);
  const at = (v, u) => [S.hip[0] + S.side[0] * v + S.up[0] * u, S.hip[1] + S.side[1] * v + S.up[1] * u];
  const TT = P.torso, shU = S.shU;
  const ww = (spec.kid ? 0.9 : 0.8) * sw * (spec.waist || 1), hw = P.hipW * 1.3 * (spec.hipsK && !spec.kid ? 1.08 : 1);

  const face = {
    k: 'face', r, kid: !!spec.kid, elder: !!spec.stoop, expr, talk,
    blink: blinkAt(t, spec.seed), lookX: S.lookX, lookY: S.lookY,
    eye: spec.eye || '#2a1a14', brow: spec.brow || (spec.hair && spec.hair.color) || '#3a2a20',
    cheek: spec.cheek || null, glasses: spec.glasses || null, must: spec.beard ? spec.beard : null, lip: spec.lip || null, t,
  };
  const hp = headParts(spec, P, face);
  const headG = (items) => ({ k: 'group', x: S.head[0], y: S.head[1], rot: S.headRot, items });

  const sleeve = T.sleeve || (T.kind === 'poncho' ? T.under : T.color);
  const armW = P.armW * (puffer ? 1.35 : 1);
  const armItems = (sh, e, h) => {
    const its = [limb([sh, e, h], armW, sleeve, 'sleeve', { pat: T.sleevePat || null, pc: T.pc, pp: T.pp })];
    const d = Math.hypot(h[0] - e[0], h[1] - e[1]) || 1;
    its.push(ell(h[0] + ((h[0] - e[0]) / d) * P.handR * 0.4, h[1] + ((h[1] - e[1]) / d) * P.handR * 0.4, P.handR * 1.05, P.handR, Math.atan2(h[1] - e[1], h[0] - e[0]), skin, 'hand'));
    return its;
  };
  const skirtish = B.kind === 'skirt' || B.kind === 'long';
  const legCol = skirtish ? spec.legs || skin : B.color;
  const legItems = (hp_, k, f, front) => {
    const its = [limb([hp_, k, f], P.legW * (skirtish ? 0.82 : 1), legCol, skirtish ? 'leg' : 'pants', skirtish ? {} : { pat: B.pat || null, pc: B.pc, pp: B.pp })];
    const sa = Math.atan2(f[1] - k[1], f[0] - k[0]);
    const rot = clamp(-(sa - Math.PI / 2) * 0.6, -0.7, 0.7);
    its.push(ell(f[0] + P.footL * 0.32, f[1] + P.footH * 0.1, P.footL * 0.58, P.footH * 0.8, rot, spec.shoes || '#333', 'shoe'));
    return its;
  };

  const items = [];
  items.push(headG(hp.back));
  if (S.backArmFront < 0.5) items.push(...armItems(S.shB, S.eB, S.hB));
  items.push(...legItems(S.hipB, S.kB, S.fB, 0));
  items.push(...legItems(S.hipF, S.kF, S.fF, 1));
  // skirt
  if (skirtish || T.kind === 'dress') {
    const long = B.kind === 'long';
    const drop = long ? P.shin * 0.9 : P.shin * 0.28;
    const fl = P.legW * 0.6 + P.H * (long ? 0.03 : 0.022);
    const ground = -P.footH * 0.9;
    const pts = [at(-ww * 1.02, TT * 0.3), at(ww * 1.02, TT * 0.3), at(-hw * 1.1, -TT * 0.02), at(hw * 1.1, -TT * 0.02)];
    for (const k of [S.kB, S.kF]) {
      pts.push([k[0] - fl, k[1]], [k[0] + fl, k[1]]);
      pts.push([k[0] - fl * 1.15, Math.min(k[1] + drop, ground)], [k[0] + fl * 1.15, Math.min(k[1] + drop, ground)]);
    }
    const col = skirtish ? B.color : T.color;
    items.push(poly(hull(pts), col, 'skirt', { pat: B.pat || null, pc: B.pc, pp: B.pp, lace: B.lace || null }));
  }
  // neck
  items.push(limb([at(0, TT - P.neck * 0.5), S.head], r * 0.5, skin, 'skin'));
  // torso
  const ext = TT * (spec.kid ? 0.14 : 0.1) + (puffer ? TT * 0.06 : 0);
  const torso = [
    at(-sw * 0.4, TT + P.neck * 0.25), at(-sw * 0.93, shU + P.armW * 0.3), at(-sw * 1.03, shU - P.armW * 0.7),
    at(-sw * 0.96, shU - TT * 0.32), at(-ww, TT * 0.35), at(-hw, 0), at(-hw * 1.02, -ext),
    at(hw * 1.02, -ext), at(hw, 0), at(ww, TT * 0.35), at(sw * 0.96, shU - TT * 0.32),
    at(sw * 1.03, shU - P.armW * 0.7), at(sw * 0.93, shU + P.armW * 0.3), at(sw * 0.4, TT + P.neck * 0.25),
  ];
  items.push(poly(torso, T.kind === 'poncho' ? T.under : T.color, 'torso', { pat: T.kind === 'poncho' ? null : T.pat || null, pc: T.pc, pp: T.pp, lace: T.lace || null }));
  if (T.kind === 'cardigan') {
    items.push(poly([at(-sw * 0.4, TT + P.neck * 0.2), at(sw * 0.4, TT + P.neck * 0.2), at(sw * 0.04, TT * 0.45), at(-sw * 0.04, TT * 0.45)], T.under, 'shirt', { sharp: 1, pat: T.underPat || null, pc: T.underPc }));
    items.push(limb([at(0, TT * 0.47), at(0, -ext * 0.8)], P.H * 0.004, shade(T.color, -0.25), 'seam'));
    for (let i = 0; i < 3; i++) { const p = at(0, TT * (0.38 - i * 0.14)); items.push(ell(p[0], p[1], P.H * 0.007, P.H * 0.007, 0, T.button || shade(T.color, 0.35), 'button')); }
  }
  if (T.collar) items.push(poly([at(-sw * 0.42, TT + P.neck * 0.3), at(-sw * 0.02, TT * 0.86), at(-sw * 0.2, TT * 0.8)], T.collar, 'collar', { sharp: 1 }), poly([at(sw * 0.42, TT + P.neck * 0.3), at(sw * 0.02, TT * 0.86), at(sw * 0.2, TT * 0.8)], T.collar, 'collar', { sharp: 1 }));
  if (puffer) for (let i = 1; i <= 3; i++) { const u = TT * (0.85 - i * 0.24); items.push(limb([at(-ww * 1.02, u), at(0, u - TT * 0.03), at(ww * 1.02, u)], P.H * 0.004, T.pc ? T.pc[0] : shade(T.color, -0.15), 'seam')); }
  if (T.kind === 'hoodie') items.push(poly([at(-sw * 0.85, TT + P.neck * 0.2), at(-sw * 0.3, TT * 0.72), at(sw * 0.3, TT * 0.72), at(sw * 0.85, TT + P.neck * 0.2), at(0, TT + r * 0.35)], shade(T.color, -0.1), 'hood'), poly([at(-ww * 0.6, TT * 0.3), at(ww * 0.6, TT * 0.3), at(ww * 0.7, TT * 0.08), at(-ww * 0.7, TT * 0.08)], shade(T.color, -0.08), 'pocket'));
  if (spec.pearls) { for (let i = 0; i <= 8; i++) { const u = i / 8; const p = at(lerp(-sw * 0.38, sw * 0.38, u), TT + P.neck * 0.1 - Math.sin(u * Math.PI) * TT * 0.16); items.push(ell(p[0], p[1], P.H * 0.008, P.H * 0.008, 0, '#f7f1e3', 'pearl')); } }
  // front arm, then cloaks over the upper arms, then the head
  const frontArm = armItems(S.shF, S.eF, S.hF);
  items.push(...frontArm);
  if (T.kind === 'poncho') items.push(poly([at(-sw * 0.42, TT + P.neck * 0.3), at(-sw * 1.42, shU - TT * 0.12), at(-sw * 1.32, shU - TT * 0.6), at(0, TT * 0.06), at(sw * 1.32, shU - TT * 0.6), at(sw * 1.42, shU - TT * 0.12), at(sw * 0.42, TT + P.neck * 0.3)], T.color, 'poncho', { pat: T.pat || null, pc: T.pc, pp: T.pp, lace: T.lace || null }));
  if (spec.shawl) items.push(poly([at(-sw * 0.45, TT + P.neck * 0.4), at(-sw * 1.16, shU - TT * 0.05), at(-sw * 1.05, shU - TT * 0.4), at(0, TT * 0.42), at(sw * 1.05, shU - TT * 0.4), at(sw * 1.16, shU - TT * 0.05), at(sw * 0.45, TT + P.neck * 0.4)], spec.shawl, 'shawl', { pat: spec.shawlPat || null, pc: spec.shawlPc, lace: 'hem' }));
  items.push(headG(hp.front));
  if (S.backArmFront >= 0.5) items.push(...armItems(S.shB, S.eB, S.hB));

  // bounding box in local units (generous)
  const xs = [S.hB[0], S.hF[0], S.fB[0], S.fF[0], S.head[0], S.kF[0], S.kB[0], S.hip[0]];
  const ys = [S.hB[1], S.hF[1], S.head[1]];
  const m = r * 1.9 + armW;
  const bbox = { x0: Math.min(...xs) - m, x1: Math.max(...xs) + m, y0: Math.min(...ys) - r * 1.95, y1: P.footH * 1.5 + 2 };
  return { P, S, items, face, head: { x: S.head[0], y: S.head[1], rot: S.headRot }, bbox };
}

// ---------- painting helpers shared by the styles ----------
export function shade(hex, k) {
  const c = toRGB(hex);
  const f = v => Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k));
  return `rgb(${f(c[0])},${f(c[1])},${f(c[2])})`;
}
export function toRGB(c) {
  if (c[0] === '#') {
    const h = c.length === 4 ? c.slice(1).split('').map(x => x + x).join('') : c.slice(1);
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  const m = c.match(/[\d.]+/g) || [0, 0, 0];
  return [+m[0], +m[1], +m[2]];
}
export function mix(a, b, k) {
  const p = toRGB(a), q = toRGB(b);
  return `rgb(${Math.round(lerp(p[0], q[0], k))},${Math.round(lerp(p[1], q[1], k))},${Math.round(lerp(p[2], q[2], k))})`;
}

function capsule(ctx, a, b, w) {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  ctx.moveTo(b[0] + Math.cos(ang - Math.PI / 2) * w, b[1] + Math.sin(ang - Math.PI / 2) * w);
  ctx.arc(b[0], b[1], w, ang - Math.PI / 2, ang + Math.PI / 2);
  ctx.arc(a[0], a[1], w, ang + Math.PI / 2, ang + Math.PI * 1.5);
  ctx.closePath();
}
export function smoothPts(pts, steps = 4) {
  const n = pts.length, out = [];
  const mid = i => { const a = pts[(i + n) % n], b = pts[(i + 1) % n]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  for (let i = 0; i < n; i++) {
    const s = mid(i - 1), c = pts[i], e = mid(i);
    for (let j = 0; j < steps; j++) { const u = j / steps, v = 1 - u; out.push([v * v * s[0] + 2 * v * u * c[0] + u * u * e[0], v * v * s[1] + 2 * v * u * c[1] + u * u * e[1]]); }
  }
  return out;
}
export function trace(ctx, it) {
  ctx.beginPath();
  if (it.k === 'limb') { const w = it.w / 2; for (let i = 0; i < it.pts.length - 1; i++) capsule(ctx, it.pts[i], it.pts[i + 1], w); }
  else if (it.k === 'ell') ctx.ellipse(it.x, it.y, Math.max(0.01, it.rx), Math.max(0.01, it.ry), it.rot || 0, 0, TAU);
  else if (it.k === 'poly') {
    const p = it.pts, n = p.length;
    if (it.sharp) { ctx.moveTo(p[0][0], p[0][1]); for (let i = 1; i < n; i++) ctx.lineTo(p[i][0], p[i][1]); }
    else {
      const mid = i => { const a = p[(i + n) % n], b = p[(i + 1) % n]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
      const s = mid(-1); ctx.moveTo(s[0], s[1]);
      for (let i = 0; i < n; i++) { const m = mid(i); ctx.quadraticCurveTo(p[i][0], p[i][1], m[0], m[1]); }
    }
    ctx.closePath();
  }
}
export function bboxOf(it) {
  if (it.k === 'ell') { const m = Math.max(it.rx, it.ry); return { x0: it.x - m, y0: it.y - m, x1: it.x + m, y1: it.y + m }; }
  const pad = it.k === 'limb' ? it.w / 2 : 0;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of it.pts) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
  return { x0: x0 - pad, y0: y0 - pad, x1: x1 + pad, y1: y1 + pad };
}
// Walk the shape list; groups (the head) carry a translate + rotate.
export function walkItems(ctx, items, painter, depth = { i: 0 }) {
  for (const it of items) {
    if (it.k === 'group') { ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot); walkItems(ctx, it.items, painter, depth); ctx.restore(); }
    else if (it.k === 'face') painter.face && painter.face(ctx, it);
    else { painter.shape(ctx, it, depth.i++); }
  }
}

// Vector pattern fills (clipped to the shape). Used by Korea, France and Israel; Peru has pixel tiles.
export function vecPattern(ctx, it, seed = 1) {
  if (!it.pat) return;
  const b = bboxOf(it), c = (it.pc && it.pc[0]) || '#fff', c2 = (it.pc && it.pc[1]) || c;
  ctx.save(); trace(ctx, it); ctx.clip();
  ctx.fillStyle = c; ctx.strokeStyle = c;
  const w = b.x1 - b.x0, h = b.y1 - b.y0;
  if (it.pat === 'stripes') {
    const pp = it.pp || 10; let i = 0;
    for (let y = b.y0; y < b.y1; y += pp, i++) { ctx.fillStyle = it.pc[i % it.pc.length]; ctx.fillRect(b.x0, y + pp * 0.5, w, pp * 0.5); }
  } else if (it.pat === 'plaid') {
    const pp = it.pp || 9;
    ctx.globalAlpha = 0.45; for (let y = b.y0; y < b.y1; y += pp) ctx.fillRect(b.x0, y, w, pp * 0.35);
    for (let x = b.x0; x < b.x1; x += pp) ctx.fillRect(x, b.y0, pp * 0.35, h);
    ctx.globalAlpha = 0.7; ctx.fillStyle = c2; for (let y = b.y0 + pp * 0.6; y < b.y1; y += pp) ctx.fillRect(b.x0, y, w, 0.8);
  } else if (it.pat === 'dots') {
    const pp = it.pp || 9;
    for (let y = b.y0, j = 0; y < b.y1 + pp; y += pp, j++) for (let x = b.x0 + (j % 2) * pp / 2; x < b.x1 + pp; x += pp) { ctx.beginPath(); ctx.arc(x, y, pp * 0.17, 0, TAU); ctx.fill(); }
  } else if (it.pat === 'spots') {
    const pp = Math.max(6, w / 4.2);
    for (let y = b.y0, j = 0; y < b.y1 + pp; y += pp * 0.85, j++) for (let x = b.x0 + (j % 2) * pp / 2, i = 0; x < b.x1 + pp; x += pp, i++) {
      const hs = hash(seed + i * 7.1 + j * 13.3);
      ctx.beginPath();
      for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + hs, rr = pp * (0.26 + 0.1 * hash(hs * 9 + k)); ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.85); }
      ctx.closePath(); ctx.fill();
    }
  } else if (it.pat === 'zigzag') {
    ctx.lineWidth = Math.max(1, h * 0.22); ctx.lineJoin = 'miter';
    const zz = Math.max(4, h * 0.6); ctx.beginPath();
    for (let x = b.x0, i = 0; x <= b.x1 + zz; x += zz / 2, i++) ctx.lineTo(x, b.y0 + h * (i % 2 ? 0.25 : 0.75));
    ctx.stroke();
  } else if (it.pat === 'tocapu') {
    const pp = it.pp || 16;
    for (let y = b.y0; y < b.y1; y += pp) for (let x = b.x0; x < b.x1; x += pp) {
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x + pp / 2, y + 2); ctx.lineTo(x + pp - 2, y + pp / 2); ctx.lineTo(x + pp / 2, y + pp - 2); ctx.lineTo(x + 2, y + pp / 2); ctx.fill();
      ctx.fillStyle = c2; ctx.fillRect(x + pp / 2 - pp * 0.1, y + pp / 2 - pp * 0.1, pp * 0.2, pp * 0.2);
    }
  }
  ctx.restore();
}

// Face layout (head-local). Features sit a little forward (+x): a friendly 3/4 view.
export function faceGeom(f) {
  const r = f.r, fs = r * 0.13;
  const ey = f.kid ? r * 0.16 : r * 0.04, ex = f.kid ? r * 0.37 : r * 0.33;
  const er = (f.kid ? r * 0.125 : r * 0.092) * (f.expr === 'wonder' ? 1.15 : 1);
  return {
    fs, er, ey,
    eyes: [[fs - ex * 0.9, ey], [fs + ex, ey]],
    mouth: [fs + r * 0.05, f.kid ? r * 0.55 : r * 0.52],
    mw: r * (f.kid ? 0.26 : 0.28),
    cheeks: [[fs - ex * 1.1, ey + r * 0.3], [fs + ex * 1.15, ey + r * 0.3]],
    nose: [fs + r * 0.12, ey + r * (f.kid ? 0.2 : 0.26)],
    look: [f.lookX * er * 0.32, f.lookY * er * 0.32],
    happyEyes: f.expr === 'happy' || f.expr === 'hug',
    softEyes: f.expr === 'sing' || f.expr === 'calm',
  };
}
