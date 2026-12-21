// pose.js: the shared puppet rig behind every family module (shared/people/<fam>.js).
// It only does maths (pose angles over time, joint positions, a few path helpers). Each family module
// draws the joints in its own country's art style.
//
// Conventions (local space, before the module applies x/y/scale/facing):
//   origin = between the feet on the ground, y grows downward (canvas), +x = the way the character faces.
//   An angle `a` is measured from straight down: dir(a) = (sin a, cos a). 0 = down, PI/2 = forward (+x), PI = up.
//   Arms: R is the +x (facing-side) arm, L the -x arm; positive angles swing toward +x for both.

export const POSES = ['stand', 'sit', 'walk', 'point', 'hug', 'lookUp', 'sad', 'happy', 'sing', 'kneel'];
const TAU = Math.PI * 2;

export function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 100000) / 100000;
}

// Deterministic 1D value noise in -1..1 (pure function of x and seed).
export function noise1(x, seed = 0) {
  const i = Math.floor(x), f = x - i;
  const r = n => { const s = Math.sin((n + seed * 131.7) * 127.1) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
  const u = f * f * (3 - 2 * f);
  return r(i) * (1 - u) + r(i + 1) * u;
}

// 0 = eyes open, 1 = shut. A quick blink every few seconds, each person on their own rhythm.
export function blinkAmt(t, seed) {
  const period = 2.9 + seed * 2.6;
  const p = (((t + seed * 11) % period) + period) % period;
  if (p < 0.16) return Math.sin((p / 0.16) * Math.PI);
  // an occasional double blink
  if (seed > 0.5 && p > 0.3 && p < 0.44) return Math.sin(((p - 0.3) / 0.14) * Math.PI);
  return 0;
}

export const dir = a => ({ x: Math.sin(a), y: Math.cos(a) });
const add = (p, v, k = 1) => ({ x: p.x + v.x * k, y: p.y + v.y * k });
export const lerpP = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });

// Pose angles for a moment in time. `seed` (0..1) desynchronises people; `kid` makes motion a touch livelier.
export function rig(pose, t, seed = 0, { kid = false, bounce = 0 } = {}) {
  const br = Math.sin(TAU * t / (kid ? 2.9 : 3.6) + seed * 6.28);
  const R = {
    pose, breath: br, lean: 0.012 * Math.sin(t * 0.7 + seed * 9), sway: 0.004 * Math.sin(t * 0.9 + seed * 5),
    bob: 0, headTilt: 0.04 * Math.sin(t * 0.5 + seed * 3), faceX: 0.1, faceY: 0,
    gazeX: 0.25 + 0.2 * noise1(t * 0.4, seed * 50), gazeY: 0.1 * noise1(t * 0.3, seed * 80),
    armL: [-0.12 - 0.02 * br, -0.06], armR: [0.12 + 0.02 * br, 0.06],
    legL: [-0.035, -0.035, 1, 1], legR: [0.035, 0.035, 1, 1], // [thighAngle, shinAngle, thighLenK, shinLenK]
    mood: 'neutral', eyesHappy: false, brows: 0, slump: 0, kneel: false, sit: false,
  };
  const s = (f, ph = 0) => Math.sin(t * f + seed * 7 + ph);
  switch (pose) {
    case 'walk': {
      const ph = t * TAU * 0.95 + seed * 3;
      const sw = Math.sin(ph), sw2 = Math.sin(ph + Math.PI);
      R.legR = [0.36 * sw, 0.36 * sw - 0.75 * Math.max(0, Math.cos(ph)), 1, 1];
      R.legL = [0.36 * sw2, 0.36 * sw2 - 0.75 * Math.max(0, Math.cos(ph + Math.PI)), 1, 1];
      R.armR = [-0.32 * sw + 0.05, -0.32 * sw + 0.35];
      R.armL = [-0.32 * sw2 - 0.05, -0.32 * sw2 + 0.3];
      R.bob = -0.014 * Math.abs(Math.cos(ph));
      R.lean = 0.05; R.faceX = 0.28; R.gazeX = 0.8; R.gazeY = 0;
      R.headTilt = 0.03 * Math.sin(ph * 2);
      break;
    }
    case 'point': {
      const jab = 0.05 * Math.sin(t * 3.1 + seed);
      R.armR = [1.72 + jab, 1.62 + jab * 1.4];
      R.armL = [-0.55, 0.75];          // hand on hip
      R.faceX = 0.3; R.gazeX = 1; R.gazeY = -0.3; R.lean = 0.05; R.brows = 0.3;
      break;
    }
    case 'hug': {
      const rock = Math.sin(t * 1.5 + seed);
      R.armR = [0.42, -1.5]; R.armL = [-0.42, 1.5];
      R.lean = 0.06 * rock; R.headTilt = 0.12 + 0.05 * rock; R.mood = 'happy'; R.eyesHappy = true;
      R.faceY = 0.04;
      break;
    }
    case 'lookUp': {
      R.faceY = -0.24; R.gazeY = -1; R.gazeX = 0.15 * s(0.5); R.headTilt = 0.03 * s(0.6);
      R.armR = [0.2, 0.15]; R.armL = [-0.2, -0.15]; R.brows = 0.8; R.mood = 'wonder'; R.lean = -0.01;
      break;
    }
    case 'sad': {
      const sb = Math.sin(TAU * t / 5 + seed * 6.28);
      R.breath = sb; R.faceY = 0.17; R.gazeY = 0.8; R.gazeX = 0.1; R.headTilt = 0.1 + 0.02 * sb;
      R.armR = [0.05, 0.0]; R.armL = [-0.05, 0.0]; R.slump = 1; R.mood = 'sad'; R.brows = -1; R.lean = 0.01 * sb;
      break;
    }
    case 'happy': {
      const hop = Math.abs(Math.sin(t * Math.PI * 2.1 + seed * 3));
      R.bob = -0.035 * hop; R.mood = 'happy'; R.eyesHappy = Math.sin(t * 0.9 + seed * 4) > -0.2;
      const wave = 0.18 * Math.sin(t * 6.6 + seed);
      R.armR = [2.35 + wave, 2.75 + wave]; R.armL = [-2.35 + wave, -2.75 + wave];
      R.legR = [0.06, 0.06 - 0.25 * hop, 1, 1]; R.legL = [-0.06, -0.06 - 0.25 * hop, 1, 1];
      R.faceY = -0.05; R.lean = 0.04 * Math.sin(t * 3 + seed); R.brows = 0.5;
      break;
    }
    case 'sing': {
      const sw = Math.sin(t * 1.25 + seed * 2);
      R.armR = [0.8 + 0.12 * sw, 1.25 + 0.15 * sw]; R.armL = [-0.8 + 0.12 * sw, -1.25 + 0.15 * sw];
      R.lean = 0.04 * sw; R.faceY = -0.08; R.gazeY = -0.35; R.gazeX = 0.2 * sw; R.mood = 'happy'; R.brows = 0.5;
      R.headTilt = 0.06 * sw;
      break;
    }
    case 'sit': {
      R.sit = true;
      R.legR = [1.5, 0.08, 0.55, 1]; R.legL = [1.42, 0.0, 0.55, 1];
      R.armR = [0.45, 1.35]; R.armL = [0.3, 1.25];
      R.faceX = 0.18; R.lean = -0.02 + 0.01 * s(0.6);
      break;
    }
    case 'kneel': {
      R.kneel = true;
      R.legR = [1.4, 0.12, 0.6, 1]; R.legL = [0.05, -1.55, 1, 0.55];
      R.armR = [0.95 + 0.06 * s(1.4), 1.35 + 0.1 * s(1.4)]; R.armL = [0.55, 1.2];
      R.lean = 0.16; R.faceY = 0.14; R.gazeY = 0.7; R.gazeX = 0.5; R.faceX = 0.22;
      break;
    }
    default: break; // stand
  }
  if (bounce) { // samba bounce (Brazil): a little lift and a hip sway on every pose but sit/kneel
    if (!R.sit && !R.kneel) {
      R.bob += -0.012 * bounce * Math.abs(Math.sin(t * Math.PI * 1.7 + seed * 3));
      R.sway += 0.012 * bounce * Math.sin(t * Math.PI * 0.85 + seed * 3);
      R.lean += 0.025 * bounce * Math.sin(t * Math.PI * 0.85 + seed * 3 + 0.6);
    }
  }
  return R;
}

// Joint positions for a body spec under a rig. spec: {H, head (radius / H), leg (leg length / H),
// shW, hipW (fractions of H), arm (arm length / H), neck (fraction of H)}.
export function layout(spec, R) {
  const H = spec.H, r = spec.head * H;
  const legLen = spec.leg * H, thigh = legLen * 0.5, shin = legLen * 0.5;
  const neckLen = (spec.neck ?? 0.03) * H;
  const torsoLen = H - legLen - r * 1.92 - neckLen;
  const hipW = spec.hipW * H, shW = spec.shW * H;
  const upper = spec.arm * H * 0.52, lower = spec.arm * H * 0.48;

  let hip = { x: R.sway * H, y: -legLen };
  const leg = (side, a) => {
    const h = { x: hip.x + side * hipW * 0.5, y: hip.y };
    const knee = add(h, dir(a[0]), thigh * a[2]);
    const foot = add(knee, dir(a[1]), shin * a[3]);
    return { h, knee, foot };
  };
  let LL = leg(-1, R.legL), LR = leg(1, R.legR);
  const ground = Math.max(LL.foot.y, LR.foot.y, LL.knee.y, LR.knee.y);
  const dy = -ground + R.bob * H;
  const sh = p => ({ x: p.x, y: p.y + dy });
  hip = sh(hip);
  LL = { h: sh(LL.h), knee: sh(LL.knee), foot: sh(LL.foot) };
  LR = { h: sh(LR.h), knee: sh(LR.knee), foot: sh(LR.foot) };

  const lean = R.lean;
  const u = { x: Math.sin(lean), y: -Math.cos(lean) };    // body up
  const perp = { x: Math.cos(lean), y: Math.sin(lean) };  // body right (+x)
  const breathLift = (R.breath * 0.5 + 0.5) * 0.006 * H;
  const shC = add(hip, u, torsoLen - R.slump * 0.045 * torsoLen + breathLift);
  const shL = add(shC, perp, -shW / 2), shR = add(shC, perp, shW / 2);
  const neckTop = add(shC, u, neckLen);
  const ht = lean + R.headTilt;
  const hu = { x: Math.sin(ht), y: -Math.cos(ht) };
  const head = add(neckTop, hu, r * 0.9);
  const arm = (s0, a) => {
    const el = add(s0, dir(a[0] + lean), upper);
    const hand = add(el, dir(a[1] + lean), lower);
    return { sh: s0, el, hand };
  };
  const AL = arm(shL, R.armL), AR = arm(shR, R.armR);
  const waist = lerpP(hip, shC, 0.38);
  return { H, r, hip, hipL: LL.h, hipR: LR.h, kneeL: LL.knee, kneeR: LR.knee, footL: LL.foot, footR: LR.foot,
    shC, shL, shR, neckTop, head, headAngle: ht, lean, u, perp, waist,
    elL: AL.el, elR: AR.el, handL: AL.hand, handR: AR.hand, upper, lower, thigh, shin, torsoLen, shW, hipW };
}

// A closed outline around a polyline with per-point widths and round ends (a limb, a sleeve, a trouser leg).
export function limbPath(ctx, pts, widths) {
  const n = pts.length, w = i => (Array.isArray(widths) ? widths[i] : widths) / 2;
  const nor = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let tx = b.x - a.x, ty = b.y - a.y; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    nor.push({ x: -ty, y: tx });
  }
  ctx.beginPath();
  ctx.moveTo(pts[0].x + nor[0].x * w(0), pts[0].y + nor[0].y * w(0));
  for (let i = 1; i < n; i++) ctx.lineTo(pts[i].x + nor[i].x * w(i), pts[i].y + nor[i].y * w(i));
  const aE = Math.atan2(nor[n - 1].y, nor[n - 1].x);
  ctx.arc(pts[n - 1].x, pts[n - 1].y, w(n - 1), aE, aE - Math.PI, true);
  for (let i = n - 2; i >= 0; i--) ctx.lineTo(pts[i].x - nor[i].x * w(i), pts[i].y - nor[i].y * w(i));
  const aS = Math.atan2(nor[0].y, nor[0].x);
  ctx.arc(pts[0].x, pts[0].y, w(0), aS + Math.PI, aS, true);
  ctx.closePath();
}

// Point at fraction f (0..1) along hip -> knee -> foot.
export function alongLeg(h, knee, foot, f) {
  const l1 = Math.hypot(knee.x - h.x, knee.y - h.y), l2 = Math.hypot(foot.x - knee.x, foot.y - knee.y);
  const d = f * (l1 + l2);
  return d <= l1 ? lerpP(h, knee, d / (l1 || 1)) : lerpP(knee, foot, (d - l1) / (l2 || 1));
}

// A smooth closed blob through points (quadratic midpoints): good for robes, hair, skirts.
export function blobPath(ctx, pts) {
  const n = pts.length;
  ctx.beginPath();
  const m = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  let s = m(pts[n - 1], pts[0]);
  ctx.moveTo(s.x, s.y);
  for (let i = 0; i < n; i++) { const p = pts[i], q = m(p, pts[(i + 1) % n]); ctx.quadraticCurveTo(p.x, p.y, q.x, q.y); }
  ctx.closePath();
}

// Mouth: open amount 0..1, only from talk (never from the pose). Mood picks the closed shape.
export function mouthOpen(talk) { return Math.max(0, Math.min(1, talk || 0)); }

// Apply x, y, scale, facing; returns the local rig + joints. Callers restore ctx themselves.
export function begin(ctx, { x = 0, y = 0, scale = 1, facing = 1 }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * (facing < 0 ? -1 : 1), scale);
}

// A polygon with rounded corners (radius per corner or one number).
export function roundPoly(ctx, pts, rad) {
  const n = pts.length, rr = i => (Array.isArray(rad) ? rad[i] : rad);
  ctx.beginPath();
  const m0 = lerpP(pts[n - 1], pts[0], 0.5);
  ctx.moveTo(m0.x, m0.y);
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; ctx.arcTo(p.x, p.y, q.x, q.y, rr(i)); }
  ctx.closePath();
}
