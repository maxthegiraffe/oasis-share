// Once Upon a Thank You, the code-animated musical: the Brazil family and neighbours.
// Bia, Davi, Mae (Lucia, a nurse in scrubs), Seu Jorge the baker, Dona Cida the
// seamstress and Tio Beto who fixes phones, drawn in bold Brazilian modernism:
// big flat colour blocks, rounded heavy limbs, Copacabana wave pavement, and a
// samba bounce in everyone's idle.
//
// export people, palette, drawPerson(ctx, who, {x, y, scale, t, talk, pose, facing})
//   x, y    where the feet stand (canvas units); an adult is ~420*scale tall, a kid ~260*scale
//   t       seconds (pure function of t: breathing, blinking, the samba bounce come from it)
//   talk    0..1 mouth open (only > 0 opens the mouth)
//   pose    stand sit walk point hug lookUp sad happy sing kneel wave
//   facing  1 faces right, -1 faces left
//   from, mix   optional: blend from another pose (mix 0 = from, 1 = pose)
//   hold    optional prop in the facing hand: 'phone', 'bread', 'bag', 'cake'
// Sitters sit at knee height: put a step, chair or crate under them.
// ---------------------------------------------------------------------------
// Figure rig. The same block sits in every family module (us, brazil, oman,
// japan) so each file stands alone; only the painter and costumes differ.
// Coordinates: feet on y = 0, up is negative y, +x is the way the person faces.
// Everything is a pure function of t (no state between frames).
// ---------------------------------------------------------------------------
const TAU = Math.PI * 2
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const lerp = (a, b, k) => a + (b - a) * k
const P2 = (x, y) => ({ x, y })
const add = (p, a, L) => P2(p.x + Math.sin(a) * L, p.y + Math.cos(a) * L) // angle from straight down, + toward facing
const mix = (a, b, k) => P2(lerp(a.x, b.x, k), lerp(a.y, b.y, k))
function hash(s) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) }
  return (h >>> 0) / 4294967296
}
function rng(seed) {
  let a = Math.floor(seed * 4294967296) >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let r = Math.imul(a ^ (a >>> 15), 1 | a)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}
// a smooth curve through a, b, c (passes through b at its middle)
function curve(a, b, c, n = 8) {
  const k = P2(2 * b.x - (a.x + c.x) / 2, 2 * b.y - (a.y + c.y) / 2), out = []
  for (let i = 0; i <= n; i++) {
    const u = i / n, v = 1 - u
    out.push(P2(v * v * a.x + 2 * u * v * k.x + u * u * c.x, v * v * a.y + 2 * u * v * k.y + u * u * c.y))
  }
  return out
}
// closed outline of a rounded tube along pts; w is a width or an array of widths
function tube(ctx, pts, w) {
  const n = pts.length, L = [], R = [], ws = []
  for (let i = 0; i < n; i++) {
    const hw = (Array.isArray(w) ? w[Math.round((i / (n - 1)) * (w.length - 1))] : w) / 2
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d
    L.push(P2(pts[i].x + nx * hw, pts[i].y + ny * hw)); R.push(P2(pts[i].x - nx * hw, pts[i].y - ny * hw)); ws.push(hw)
  }
  const ang = (i) => Math.atan2(L[i].y - pts[i].y, L[i].x - pts[i].x)
  ctx.beginPath()
  ctx.moveTo(L[0].x, L[0].y)
  for (let i = 1; i < n; i++) ctx.lineTo(L[i].x, L[i].y)
  ctx.arc(pts[n - 1].x, pts[n - 1].y, ws[n - 1], ang(n - 1), ang(n - 1) - Math.PI, true)
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(R[i].x, R[i].y)
  ctx.arc(pts[0].x, pts[0].y, ws[0], ang(0) + Math.PI, ang(0), true)
  ctx.closePath()
}
function ellipsePath(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); ctx.closePath() }
function polyPath(ctx, pts, close = true) {
  ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y)
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y)
  if (close) ctx.closePath()
}
// smooth closed blob through points (midpoint quadratics)
function blobPath(ctx, pts) {
  const n = pts.length, m = (i) => mix(pts[i % n], pts[(i + 1) % n], 0.5)
  ctx.beginPath(); ctx.moveTo(m(0).x, m(0).y)
  for (let i = 1; i <= n; i++) { const p = pts[i % n], q = m(i); ctx.quadraticCurveTo(p.x, p.y, q.x, q.y) }
  ctx.closePath()
}
// cached pattern per (context, name)
const patternCache = new WeakMap()
function patternFor(ctx, name, make) {
  let m = patternCache.get(ctx)
  if (!m) { m = new Map(); patternCache.set(ctx, m) }
  if (!m.has(name)) {
    const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(8, 8) : document.createElement('canvas')
    const p = make(c)
    m.set(name, p ? ctx.createPattern(p, 'repeat') : null)
  }
  return m.get(name)
}

// --- poses: angles in radians from straight down, + toward facing ---------
// arms: [upper, fore]; legs: [thigh, shin]; B = the far side (-x), F = facing side (+x)
const POSES = {
  stand: () => ({ armB: [-0.1, -0.04], armF: [0.1, 0.04], legB: [-0.03, -0.03], legF: [0.03, 0.03] }),
  walk: (t, k) => {
    const f = t * TAU * (k.kid ? 1.8 : 1.45) + k.seed * TAU, s = Math.sin(f), c = Math.cos(f)
    return { legF: [0.36 * s, 0.36 * s - 0.6 * Math.max(0, c)], legB: [-0.36 * s, -0.36 * s - 0.6 * Math.max(0, -c)],
      armF: [-0.3 * s + 0.05, -0.3 * s + 0.35], armB: [0.3 * s - 0.05, 0.3 * s + 0.3], lean: 0.05, bob: Math.abs(c) * 0.012 }
  },
  sit: () => ({ legB: [1.42, 0.06], legF: [1.5, 0.12], armB: [0.35, 1.3], armF: [0.2, 1.25], lean: -0.04 }),
  kneel: () => ({ legB: [-0.12, -1.5], legF: [1.52, 0.04], armB: [0.15, 0.5], armF: [0.55, 1.35], lean: 0.12, kneel: 1, look: -0.4 }),
  point: () => ({ armF: [2.05, 1.9], armB: [-0.12, -0.05], legB: [-0.06, -0.06], legF: [0.08, 0.08], lean: 0.05, look: 0.25, handF: 'point', brows: [0.4, 0] }),
  hug: (t) => ({ armB: [0.6, 1.75], armF: [-0.5, -1.7], legB: [-0.04, -0.04], legF: [0.06, 0.06], lean: 0.06, tilt: 0.12 + 0.03 * Math.sin(t * 1.3), eyes: 'happy', mouth: 'smile' }),
  lookUp: () => ({ armB: [-0.22, -0.12], armF: [0.22, 0.12], legB: [-0.04, -0.04], legF: [0.04, 0.04], lean: -0.07, look: 1, brows: [0.8, 0], mouth: 'flat' }),
  sad: () => ({ armB: [0.04, 0.1], armF: [-0.04, -0.1], legB: [-0.02, -0.02], legF: [0.02, 0.02], lean: 0.09, look: -0.9, tilt: 0.1, drop: 1, brows: [0, 1], mouth: 'frown', slow: 1 }),
  happy: (t, k) => ({ armB: [-2.45, -2.75], armF: [2.45, 2.75], legB: [-0.08, -0.08], legF: [0.08, 0.08], eyes: 'happy', mouth: 'grin', brows: [0.6, 0], bob: Math.abs(Math.sin(t * TAU * 1.3 + k.seed * 6)) * 0.03 }),
  sing: (t) => ({ armF: [1.55, 2.1], armB: [-0.55, -0.75], legB: [-0.05, -0.05], legF: [0.06, 0.06], look: 0.35, tilt: 0.07 * Math.sin(t * 1.4), eyes: 'soft', brows: [0.5, 0], mouth: 'smile' }),
  wave: (t) => ({ armF: [2.5, 2.95 + 0.35 * Math.sin(t * 9)], armB: [-0.1, -0.04], legB: [-0.03, -0.03], legF: [0.03, 0.03], mouth: 'grin', brows: [0.4, 0] }),
}
const NUM = ['lean', 'look', 'tilt', 'drop', 'bob', 'kneel', 'slow']
function poseParams(name, t, k) {
  const p = Object.assign({ lean: 0, look: 0, tilt: 0, drop: 0, bob: 0, kneel: 0, slow: 0, brows: [0, 0], eyes: 'open', mouth: 'smile', handF: 'mitt' },
    (POSES[name] || POSES.stand)(t, k))
  return p
}
function blendPose(a, b, m) {
  const o = Object.assign({}, m < 0.5 ? a : b)
  for (const key of NUM) o[key] = lerp(a[key], b[key], m)
  for (const key of ['armB', 'armF', 'legB', 'legF', 'brows']) o[key] = [lerp(a[key][0], b[key][0], m), lerp(a[key][1], b[key][1], m)]
  return o
}

// body measures from a person's height h (px at scale 1) and build
function measures(P) {
  const h = P.h, kid = !!P.kid, b = P.build || 1, bw = Math.sqrt(b)
  const R = (kid ? 0.13 : 0.085) * h * (P.headK || 1)
  const foot = (kid ? 0.016 : 0.02) * h
  const leg = (kid ? 0.4 : 0.46) * h
  const neck = (kid ? 0.02 : 0.03) * h
  return { h, kid, R, foot, neck, thigh: leg / 2, shin: leg / 2 - foot, torso: h - leg - neck - 2 * R,
    upper: (kid ? 0.15 : 0.17) * h, fore: (kid ? 0.14 : 0.16) * h,
    sw: kid ? R * 0.95 * b : 0.105 * h * b, hw: kid ? R * 0.74 * b : 0.072 * h * b,
    armW: (kid ? 0.06 : 0.045) * h * bw * (P.limbK || 1), legW: (kid ? 0.07 : 0.058) * h * bw * (P.limbK || 1) }
}

// solve the skeleton: returns joints (feet grounded at y = 0) and the face state
function solve(P, o) {
  const M = measures(P), t = o.t || 0, seed = hash(P.name || 'x')
  const k = { kid: M.kid, seed }
  let p = poseParams(o.pose, t, k)
  if (o.from && o.mix != null && o.mix < 1) p = blendPose(poseParams(o.from, t, k), p, clamp(o.mix, 0, 1))
  // idle life: breathing, a little sway, the style's own rhythm (P.bounce, e.g. samba)
  const br = Math.sin(t * TAU / (p.slow > 0.5 ? 5 : 3.6) + seed * TAU)
  const sway = Math.sin(t * TAU / 5.3 + seed * 9) * 0.012
  const beat = P.bounce ? Math.sin(t * TAU * P.bounce + seed * 5) : 0
  const lean = p.lean + sway + (P.stoop || 0) * (1 - p.kneel * 0.5) + beat * 0.012
  const torso = M.torso * (1 + 0.012 * br), sw = M.sw * (1 + 0.006 * br)
  const hip = P2(beat * M.h * 0.006, 0)
  const up = P2(Math.sin(lean), -Math.cos(lean)), right = P2(Math.cos(lean), Math.sin(lean))
  const S = P2(hip.x + up.x * torso, hip.y + up.y * torso + p.drop * M.h * 0.012)
  const shF = P2(S.x + right.x * sw, S.y + right.y * sw + p.drop * M.h * 0.01)
  const shB = P2(S.x - right.x * sw, S.y - right.y * sw + p.drop * M.h * 0.01)
  const armSw = Math.sin(t * TAU / 4.1 + seed * 3) * 0.04
  const arm = (sh, a) => { const e = add(sh, a[0] + armSw, M.upper); return [sh, e, add(e, a[1] + armSw * 1.4, M.fore)] }
  const hipB = P2(hip.x - M.hw * 0.55, hip.y), hipF = P2(hip.x + M.hw * 0.55, hip.y)
  const leg = (h0, a) => { const kn = add(h0, a[0], M.thigh); return [h0, kn, add(kn, a[1], M.shin)] }
  const J = { M, lean, up, right, hip, S, shF, shB, armB: arm(shB, p.armB), armF: arm(shF, p.armF), legB: leg(hipB, p.legB), legF: leg(hipF, p.legF) }
  const nod = p.look < 0 ? -p.look * M.R * 0.12 : 0
  J.head = P2(S.x + up.x * (M.neck + M.R * 0.92) + p.look * M.R * 0.04, S.y + up.y * (M.neck + M.R * 0.92) + nod)
  J.tilt = p.tilt + Math.sin(t * TAU / 4.7 + seed * 4) * 0.03 - p.look * 0.05
  // ground: the lowest foot sole (or a kneeling knee) touches y = 0
  let g = Math.max(J.legB[2].y, J.legF[2].y) + M.foot
  if (p.kneel > 0.5) g = Math.max(g, J.legB[1].y + M.legW * 0.5)
  g += -(p.bob || 0) * M.h - (P.bounce ? Math.abs(beat) * M.h * 0.008 : 0)
  const sh = (q) => { q.y -= g }
  for (const q of [J.hip, J.S, J.shF, J.shB, J.head, hipB, hipF, ...J.armB.slice(1), ...J.armF.slice(1), ...J.legB.slice(1), ...J.legF.slice(1)]) sh(q)
  // face
  const bp = 3.3 + seed * 2.4, bt = (t + seed * 7) % bp
  const blink = bt < 0.14 ? Math.sin((bt / 0.14) * Math.PI) : 0
  J.E = { blink, eyes: p.eyes, mouth: p.mouth, brows: p.brows, look: p.look, talk: clamp(o.talk || 0, 0, 1), sing: o.pose === 'sing' }
  J.p = p
  return J
}
// point along a leg (0 = hip, 1 = sole)
function alongLeg(L, f) {
  const a = Math.hypot(L[1].x - L[0].x, L[1].y - L[0].y), b = Math.hypot(L[2].x - L[1].x, L[2].y - L[1].y), d = f * (a + b)
  return d <= a ? mix(L[0], L[1], d / a) : mix(L[1], L[2], (d - a) / b)
}

// --- face: drawn in head-local space (center 0,0, radius R, already tilted) ---
// st: { ink, eye: 'dot'|'big'|'almond'|'ink', eyeW, eyeH, shine, blush, browW, nose, mouthIn, lip, lw }
function drawFace(ctx, R, E, st) {
  const turn = R * 0.12, ly = -E.look * R * 0.17
  const ex = R * (st.gap || 0.36), ey = R * 0.1 + ly
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  if (st.blush) for (const s of [-1, 1]) {
    ctx.fillStyle = st.blush; ellipsePath(ctx, turn + s * ex * 1.18, ey + R * 0.3, R * 0.15, R * 0.09); ctx.fill()
  }
  for (const s of [-1, 1]) {
    const cx = turn + s * ex, cy = ey
    ctx.strokeStyle = st.ink; ctx.fillStyle = st.ink
    if (E.eyes === 'happy' || (E.eyes === 'soft' && E.talk > 0.05)) {
      ctx.lineWidth = R * 0.075; ctx.beginPath(); ctx.arc(cx, cy + R * 0.06, R * st.eyeW * 1.1, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke()
    } else {
      const open = (1 - E.blink) * (E.eyes === 'soft' ? 0.6 : 1)
      const w = R * st.eyeW, hgt = R * st.eyeH * Math.max(0.12, open)
      if (st.eye === 'almond') {
        ctx.beginPath(); ctx.moveTo(cx - w * 1.5, cy); ctx.quadraticCurveTo(cx, cy - hgt * 1.4, cx + w * 1.5, cy)
        ctx.quadraticCurveTo(cx, cy + hgt * 1.2, cx - w * 1.5, cy); ctx.fillStyle = st.white || '#fff8ec'; ctx.fill()
        ctx.lineWidth = R * 0.05; ctx.stroke()
        if (open > 0.3) { ctx.fillStyle = st.ink; ellipsePath(ctx, cx + R * 0.03, cy + R * 0.01, w * 0.75, Math.min(hgt, w * 0.85)); ctx.fill() }
      } else {
        ellipsePath(ctx, cx, cy, w, hgt); ctx.fill()
      }
      if (st.shine && open > 0.45) {
        ctx.fillStyle = 'rgba(255,255,255,0.9)'; ellipsePath(ctx, cx + w * 0.35, cy - hgt * 0.35, w * 0.32, w * 0.32); ctx.fill()
      }
      if (open < 0.5 && st.eye !== 'almond') { ctx.lineWidth = R * 0.06; ctx.beginPath(); ctx.moveTo(cx - w * 1.2, cy); ctx.lineTo(cx + w * 1.2, cy); ctx.stroke() }
    }
    // brows: [raise, worry]
    const by = cy - R * (0.3 + 0.08 * E.brows[0]), bw = R * (st.browW || 0.16)
    const tiltB = -s * (0.08 + 0.42 * E.brows[1])
    ctx.lineWidth = R * (st.browT || 0.07); ctx.strokeStyle = st.brow || st.ink
    ctx.beginPath(); ctx.moveTo(cx - bw * Math.cos(tiltB), by + bw * Math.sin(tiltB)); ctx.lineTo(cx + bw * Math.cos(tiltB), by - bw * Math.sin(tiltB)); ctx.stroke()
  }
  // nose
  ctx.strokeStyle = st.noseCol || st.ink; ctx.lineWidth = R * 0.045
  if (st.nose === 'hook') { ctx.beginPath(); ctx.moveTo(turn + R * 0.06, ey + R * 0.1); ctx.quadraticCurveTo(turn + R * 0.14, ey + R * 0.26, turn + R * 0.02, ey + R * 0.27); ctx.stroke() }
  else if (st.nose === 'dot') { ctx.fillStyle = st.noseCol || st.ink; ellipsePath(ctx, turn + R * 0.04, ey + R * 0.24, R * 0.05, R * 0.035); ctx.fill() }
  // mouth: opens only while talking
  const mx = turn + R * 0.02, my = R * 0.5 + ly * 0.6, mw = R * (st.mouthW || 0.2)
  if (E.talk > 0.03) {
    const oh = R * (0.06 + 0.3 * E.talk), ow = mw * (E.sing ? 0.9 + 0.2 * E.talk : 1.1)
    ctx.fillStyle = st.mouthIn || '#5a1e1e'
    ctx.beginPath(); ctx.moveTo(mx - ow, my - oh * 0.25)
    ctx.quadraticCurveTo(mx, my - oh * (E.sing ? 0.7 : 0.45), mx + ow, my - oh * 0.25)
    ctx.quadraticCurveTo(mx + ow * 0.9, my + oh, mx, my + oh); ctx.quadraticCurveTo(mx - ow * 0.9, my + oh, mx - ow, my - oh * 0.25)
    ctx.closePath(); ctx.fill()
    ctx.save(); ctx.clip(); ctx.fillStyle = st.tongue || '#e0707a'; ellipsePath(ctx, mx, my + oh * 0.95, ow * 0.6, oh * 0.45); ctx.fill(); ctx.restore()
  } else {
    ctx.strokeStyle = st.lip || st.ink; ctx.lineWidth = R * 0.06; ctx.beginPath()
    const m = E.mouth
    if (m === 'frown') { ctx.moveTo(mx - mw * 0.8, my + R * 0.06); ctx.quadraticCurveTo(mx, my - R * 0.07, mx + mw * 0.8, my + R * 0.06) }
    else if (m === 'flat') { ctx.moveTo(mx - mw * 0.5, my); ctx.quadraticCurveTo(mx, my + R * 0.04, mx + mw * 0.5, my) }
    else if (m === 'grin') { ctx.moveTo(mx - mw * 1.1, my - R * 0.04); ctx.quadraticCurveTo(mx, my + R * 0.2, mx + mw * 1.1, my - R * 0.04) }
    else { ctx.moveTo(mx - mw * 0.85, my - R * 0.02); ctx.quadraticCurveTo(mx, my + R * 0.12, mx + mw * 0.85, my - R * 0.02) }
    ctx.stroke()
  }
  ctx.restore()
}

// --- hair shapes (paths in head-local space). The painter fills them. ---------
const HAIR = {
  // drawn behind the head
  back: {
    long: (ctx, R) => blobPath(ctx, [P2(-R * 1.05, -R * 0.3), P2(-R * 0.9, -R * 1.15), P2(R * 0.9, -R * 1.15), P2(R * 1.1, -R * 0.3), P2(R * 1.15, R * 1.5), P2(R * 0.2, R * 1.75), P2(-R * 1.15, R * 1.55)]),
    shoulder: (ctx, R) => blobPath(ctx, [P2(-R * 1.05, -R * 0.4), P2(-R * 0.9, -R * 1.15), P2(R * 0.9, -R * 1.15), P2(R * 1.1, -R * 0.4), P2(R * 1.15, R * 0.95), P2(-R * 1.12, R * 0.95)]),
    bob: (ctx, R) => blobPath(ctx, [P2(-R * 1.12, -R * 0.2), P2(-R, -R * 1.15), P2(R, -R * 1.15), P2(R * 1.14, -R * 0.2), P2(R * 1.12, R * 0.62), P2(-R * 1.12, R * 0.62)]),
  },
  // drawn over the top of the head
  front: {
    short: (ctx, R) => { ctx.beginPath(); ctx.moveTo(-R * 1.0, -R * 0.05); ctx.bezierCurveTo(-R * 1.15, -R * 1.25, R * 1.15, -R * 1.25, R * 1.0, -R * 0.05); ctx.quadraticCurveTo(R * 0.85, -R * 0.55, R * 0.2, -R * 0.62); ctx.quadraticCurveTo(-R * 0.5, -R * 0.4, -R * 1.0, -R * 0.05); ctx.closePath() },
    messy: (ctx, R) => { ctx.beginPath(); ctx.moveTo(-R * 1.02, -R * 0.0)
      const tips = [[-1.15, -0.7], [-0.8, -1.2], [-0.3, -1.3], [0.2, -1.35], [0.7, -1.2], [1.12, -0.75]]
      ctx.lineTo(-R * 1.2, -R * 0.35)
      for (let i = 0; i < tips.length; i++) { const [x, y] = tips[i]; ctx.quadraticCurveTo(R * (x - 0.1), R * (y + 0.25), R * x, R * y) }
      ctx.lineTo(R * 1.02, -R * 0.05); ctx.quadraticCurveTo(R * 0.7, -R * 0.5, R * 0.35, -R * 0.42); ctx.lineTo(R * 0.15, -R * 0.62); ctx.lineTo(-R * 0.15, -R * 0.45)
      ctx.lineTo(-R * 0.45, -R * 0.6); ctx.quadraticCurveTo(-R * 0.8, -R * 0.4, -R * 1.02, 0); ctx.closePath() },
    bangs: (ctx, R) => { ctx.beginPath(); ctx.moveTo(-R * 1.05, R * 0.1); ctx.bezierCurveTo(-R * 1.2, -R * 1.3, R * 1.2, -R * 1.3, R * 1.05, R * 0.1)
      ctx.quadraticCurveTo(R * 0.9, -R * 0.3, R * 0.5, -R * 0.35); ctx.quadraticCurveTo(R * 0.1, -R * 0.25, -R * 0.1, -R * 0.42); ctx.quadraticCurveTo(-R * 0.6, -R * 0.3, -R * 0.75, -R * 0.4); ctx.quadraticCurveTo(-R * 0.95, -R * 0.2, -R * 1.05, R * 0.1); ctx.closePath() },
    part: (ctx, R) => { ctx.beginPath(); ctx.moveTo(-R * 1.06, R * 0.15); ctx.bezierCurveTo(-R * 1.2, -R * 1.25, R * 1.2, -R * 1.3, R * 1.06, R * 0.15)
      ctx.quadraticCurveTo(R * 0.9, -R * 0.5, R * 0.25, -R * 0.62); ctx.quadraticCurveTo(-R * 0.7, -R * 0.55, -R * 1.06, R * 0.15); ctx.closePath() },
    fringe: (ctx, R) => { // elder: hair on the sides, little on top
      ctx.beginPath(); ctx.moveTo(-R * 1.04, R * 0.15); ctx.quadraticCurveTo(-R * 1.12, -R * 0.7, -R * 0.55, -R * 0.95); ctx.quadraticCurveTo(0, -R * 1.12, R * 0.55, -R * 0.95)
      ctx.quadraticCurveTo(R * 1.12, -R * 0.7, R * 1.04, R * 0.15); ctx.quadraticCurveTo(R * 0.95, -R * 0.35, R * 0.75, -R * 0.55); ctx.quadraticCurveTo(0, -R * 0.82, -R * 0.75, -R * 0.55); ctx.quadraticCurveTo(-R * 0.95, -R * 0.35, -R * 1.04, R * 0.15); ctx.closePath() },
    curly: (ctx, R) => { ctx.beginPath(); const n = 9
      for (let i = 0; i <= n; i++) { const a = Math.PI * (1.05 + 0.9 * (i / n)); ctx.moveTo(Math.cos(a) * R * 0.98 + R * 0.3, Math.sin(a) * R * 0.98); ctx.arc(Math.cos(a) * R * 0.98, Math.sin(a) * R * 0.98, R * 0.3, 0, TAU) } },
  },
}

// --- the human: legs, clothes, head, arms. S is the family's painter. -----------
// S.fill(ctx, pathFn, fill, part)  fills a shape in the family style
// S.face  face style for drawFace; S.handK hand size; S.after(ctx, P, J, part) optional
function drawHuman(ctx, P, J, o, S) {
  const M = J.M, R = M.R, c = P.look
  const t = o.t || 0
  const fillPath = (fn, fill, part) => S.fill(ctx, fn, fill, part)
  S.after && S.after(ctx, P, J, 'start', { t })
  const legW = M.legW, armW = M.armW
  // legs (back first)
  for (const L of [J.legB, J.legF]) {
    const pts = curve(L[0], L[1], L[2], 6)
    const bottom = c.bottom || {}
    fillPath((x) => tube(x, pts, legW), c.legs || c.skin, 'leg')
    if (bottom.type === 'pants' || bottom.type === 'shorts' || bottom.type === 'capri') {
      const f = bottom.type === 'pants' ? 0.93 : bottom.type === 'capri' ? 0.75 : 0.45
      const end = alongLeg(L, f), pts2 = curve(L[0], f > 0.5 ? L[1] : mix(L[0], end, 0.5), end, 6)
      fillPath((x) => tube(x, pts2, [legW * 1.25, legW * 1.18]), bottom.fill, 'pants')
    }
    // shoe
    const ft = L[2], sx = ft.x + legW * 0.25, sy = ft.y + M.foot * 0.2
    fillPath((x) => { x.beginPath(); x.moveTo(sx - legW * 0.75, sy + M.foot * 0.9); x.quadraticCurveTo(sx - legW * 0.8, sy - legW * 0.55, sx + legW * 0.1, sy - legW * 0.5); x.quadraticCurveTo(sx + legW * 1.25, sy - legW * 0.3, sx + legW * 1.2, sy + M.foot * 0.9); x.closePath() }, c.shoes || '#3a2a20', 'shoe')
  }
  // torso and long garments
  const r = J.right, hw = M.hw * (c.hipK || 1)
  const hB = P2(J.hip.x - r.x * hw, J.hip.y - r.y * hw + legW * 0.35), hF = P2(J.hip.x + r.x * hw, J.hip.y + r.y * hw + legW * 0.35)
  const waistB = mix(J.shB, hB, 0.78), waistF = mix(J.shF, hF, 0.78)
  const belly = (P.build || 1) > 1.15 ? (P.build - 1) * M.h * 0.18 : 0
  const torsoPath = (x) => {
    x.beginPath()
    x.moveTo(J.shB.x, J.shB.y + R * 0.25)
    x.quadraticCurveTo(J.shB.x, J.shB.y, J.shB.x + R * 0.3, J.shB.y - R * 0.04)
    x.lineTo(J.shF.x - R * 0.3, J.shF.y - R * 0.04)
    x.quadraticCurveTo(J.shF.x, J.shF.y, J.shF.x, J.shF.y + R * 0.25)
    x.quadraticCurveTo(mix(J.shF, hF, 0.6).x + belly, mix(J.shF, hF, 0.6).y, hF.x, hF.y)
    x.lineTo(hB.x, hB.y)
    x.closePath()
  }
  if (c.hair && HAIR.back[c.hair.back]) {
    ctx.save(); ctx.translate(J.head.x, J.head.y); ctx.rotate(J.tilt)
    fillPath((x) => HAIR.back[c.hair.back](x, R), c.hair.fill, 'hairBack'); ctx.restore()
  }
  const bottom = c.bottom || {}
  if (bottom.type === 'skirt' || bottom.type === 'robe') {
    const f = bottom.hem || (bottom.type === 'robe' ? 0.94 : 0.55)
    const flare = bottom.flare == null ? 1 : bottom.flare
    const eB = alongLeg(J.legB, f), eF = alongLeg(J.legF, f)
    const kB = alongLeg(J.legB, Math.min(f, 0.5)), kF = alongLeg(J.legF, Math.min(f, 0.5))
    const dir = Math.sign(eF.x - eB.x) || 1
    const hemB = P2(Math.min(eB.x, eF.x) - legW * (0.9 + flare * 0.7), Math.max(eB.y, eF.y) * 0.5 + eB.y * 0.5)
    const hemF = P2(Math.max(eB.x, eF.x) + legW * (0.9 + flare * 0.7), Math.max(eB.y, eF.y) * 0.5 + eF.y * 0.5)
    const sitting = J.p.legF[0] > 0.9
    const skirtPath = (x) => {
      x.beginPath()
      const top = bottom.type === 'robe'
      if (top) { x.moveTo(J.shB.x, J.shB.y + R * 0.25); x.quadraticCurveTo(J.shB.x, J.shB.y, J.shB.x + R * 0.3, J.shB.y - R * 0.04); x.lineTo(J.shF.x - R * 0.3, J.shF.y - R * 0.04); x.quadraticCurveTo(J.shF.x, J.shF.y, J.shF.x, J.shF.y + R * 0.25) }
      else { x.moveTo(waistB.x, waistB.y); x.lineTo(waistF.x, waistF.y) }
      if (sitting) {
        const kn = J.legF[1]
        x.quadraticCurveTo(hF.x + legW, hF.y - legW, kn.x + legW * 0.9, kn.y - legW * 0.9)
        x.lineTo(Math.max(kn.x, eF.x) + legW * 0.9 * flare, eF.y + legW * 0.2); x.lineTo(Math.min(J.legB[1].x, eB.x) - legW * 0.5, eB.y + legW * 0.2)
        x.lineTo(J.legB[1].x - legW * 0.2, J.legB[1].y + legW * 0.6); x.lineTo(hB.x - legW * 0.4, hB.y + legW * 0.6)
      } else {
        x.quadraticCurveTo(hF.x + belly * 0.6 + legW * 0.2 * dir, hF.y, Math.max(kF.x + legW * 0.8, hemF.x * 0.6 + kF.x * 0.4 + legW * 0.6), (hF.y + hemF.y) / 2)
        x.lineTo(hemF.x, hemF.y)
        x.quadraticCurveTo((hemF.x + hemB.x) / 2, Math.max(hemF.y, hemB.y) + legW * 0.35, hemB.x, hemB.y)
        x.lineTo(Math.min(kB.x - legW * 0.8, hemB.x * 0.6 + kB.x * 0.4 - legW * 0.6), (hB.y + hemB.y) / 2)
        x.quadraticCurveTo(hB.x - legW * 0.2, hB.y, waistB.x, waistB.y)
      }
      x.closePath()
    }
    if (bottom.type === 'robe') fillPath(skirtPath, bottom.fill || c.top.fill, 'robe')
    else { fillPath(torsoPath, c.top.fill, 'torso'); fillPath(skirtPath, bottom.fill, 'skirt') }
  } else fillPath(torsoPath, c.top.fill, 'torso')
  S.after && S.after(ctx, P, J, 'torso', { hB, hF, waistB, waistF, t })
  // neck + head
  fillPath((x) => tube(x, [J.S, J.head], R * 0.42), c.skin, 'neck')
  S.after && S.after(ctx, P, J, 'neck', { t })
  ctx.save(); ctx.translate(J.head.x, J.head.y); ctx.rotate(J.tilt)
  S.after && S.after(ctx, P, J, 'headBack', { R, t })
  fillPath((x) => blobPath(x, [P2(-R, -R * 0.15), P2(-R * 0.92, -R * 1.02), P2(R * 0.92, -R * 1.02), P2(R, -R * 0.15), P2(R * 0.88, R * (M.kid ? 0.95 : 1.05)), P2(-R * 0.88, R * (M.kid ? 0.95 : 1.05))]), c.skin, 'head')
  S.after && S.after(ctx, P, J, 'face', { R, t })
  drawFace(ctx, R, J.E, Object.assign({}, S.face, c.face || {}))
  if (c.hair && HAIR.front[c.hair.front]) fillPath((x) => HAIR.front[c.hair.front](x, R), c.hair.fill, 'hair')
  S.after && S.after(ctx, P, J, 'head', { R, t })
  ctx.restore()
  // arms (back, then the facing arm)
  const sleeve = c.top.sleeve == null ? 0.9 : c.top.sleeve
  for (const [A, side] of [[J.armB, 'B'], [J.armF, 'F']]) {
    const pts = curve(A[0], A[1], A[2], 6)
    fillPath((x) => tube(x, pts, armW), c.skin, 'arm')
    if (sleeve > 0) {
      const n = Math.max(1, Math.round(6 * sleeve)), sp = pts.slice(0, n + 1)
      fillPath((x) => tube(x, sp, [armW * 1.45, armW * 1.3]), c.top.sleeveFill || c.top.fill, 'sleeve')
    }
    const hd = A[2], hk = (S.handK || 1) * armW * 0.62
    const pointing = side === 'F' && J.p.handF === 'point'
    if (pointing) { const a = Math.atan2(A[2].y - A[1].y, A[2].x - A[1].x); fillPath((x) => ellipsePath(x, hd.x + Math.cos(a) * hk * 0.5, hd.y + Math.sin(a) * hk * 0.5, hk * 1.5, hk * 0.8, a), c.hands || c.skin, 'hand') }
    else fillPath((x) => ellipsePath(x, hd.x, hd.y, hk * 1.05, hk), c.hands || c.skin, 'hand')
    S.after && S.after(ctx, P, J, 'hand' + side, { t, hand: hd })
  }
  S.after && S.after(ctx, P, J, 'end', { t })
}

// --- four-legged friends (dog, goat): a simple side-view rig ------------------
// pose names map to animal moods; talk opens the mouth (a bark, a bleat)
function solveQuad(P, o) {
  const t = o.t || 0, seed = hash(P.name), h = P.h, L = P.len
  const legH = h * 0.42, bodyH = h * 0.34
  const pose = o.pose || 'stand'
  const br = Math.sin(t * TAU / 2.2 + seed * TAU)
  let bodyA = 0, hipLift = 0, headA = 0, headUp = 0, tailA = -0.6, wag = Math.sin(t * TAU * 1.6) * 0.25, ears = 0, eyes = 'open'
  let legs = [[0.05, 0], [-0.05, 0], [0.05, 0], [-0.05, 0]] // front far, front near, back far, back near: [upper, lower]
  if (pose === 'walk') { const f = t * TAU * 2.1 + seed * 6, s = Math.sin(f); legs = [[0.4 * s, 0.4 * s - 0.3], [-0.4 * s, -0.4 * s - 0.3], [-0.4 * s, -0.4 * s + 0.3], [0.4 * s, 0.4 * s + 0.3]]; wag *= 1.4; hipLift = Math.abs(Math.cos(f)) * h * 0.02 }
  if (pose === 'sit') { bodyA = -0.55; legs = [[0.12, 0.05], [0.18, 0.08], [1.4, -1.55], [1.45, -1.55]]; tailA = 0.9 }
  if (pose === 'kneel') { bodyA = 0; hipLift = -legH * 0.8; legs = [[1.5, 1.6], [1.45, 1.6], [1.45, -1.5], [1.5, -1.5]]; headUp = 0.1; tailA = 1.2; wag *= 0.4 }
  if (pose === 'happy') { hipLift = Math.abs(Math.sin(t * TAU * 1.5)) * h * 0.08; wag = Math.sin(t * TAU * 4.5) * 0.5; tailA = -1.1; headUp = 0.25; eyes = 'happy' }
  if (pose === 'sad') { headA = 0.45; tailA = 0.4; wag = 0; ears = 1; headUp = -0.25 }
  if (pose === 'lookUp') { headUp = 0.75; headA = -0.5 }
  if (pose === 'point') { legs[1] = [1.2, -0.3]; headA = -0.1; tailA = -0.2; wag = 0 }
  if (pose === 'hug') { headA = 0.15; eyes = 'happy'; wag = Math.sin(t * TAU * 3) * 0.45; legs = [[0.25, 0.1], [0.3, 0.12], [0.05, 0], [-0.05, 0]] }
  if (pose === 'sing') { headUp = 0.9; headA = -0.8; eyes = 'soft' }
  const bp = 3.1 + seed * 2, bt = (t + seed * 7) % bp, blink = bt < 0.14 ? Math.sin((bt / 0.14) * Math.PI) : 0
  return { t, h, L, legH, bodyH, bodyA, hipLift, headA, headUp, tailA: tailA + wag, ears, eyes, blink, legs, br, talk: clamp(o.talk || 0, 0, 1), pose }
}

// draws a dog or goat facing +x; Q from solveQuad; P.coat: {body, light, dark, nose}; S is the painter
function drawQuad(ctx, P, Q, S) {
  const { h, L, legH, bodyH } = Q, c = P.coat, goat = P.kind === 'goat'
  const sit = Q.pose === 'sit'
  const B0 = P2(-L * 0.3, sit ? -h * 0.2 : -legH - Q.hipLift)
  const rot = (dx, dy) => P2(B0.x + dx * Math.cos(Q.bodyA) - dy * Math.sin(Q.bodyA), B0.y + dx * Math.sin(Q.bodyA) + dy * Math.cos(Q.bodyA))
  const F0 = rot(L * 0.56, 0)
  const legPts = (top, a) => { const k = add(top, a[0], legH * 0.52); return [top, k, add(k, a[1], legH * 0.5)] }
  const legs = [legPts(P2(F0.x + L * 0.05, F0.y), Q.legs[0]), legPts(P2(F0.x - L * 0.03, F0.y), Q.legs[1]), legPts(P2(B0.x + L * 0.06, B0.y), Q.legs[2]), legPts(P2(B0.x - L * 0.01, B0.y), Q.legs[3])]
  const bodyC = rot(L * 0.3, -bodyH * 0.25)
  const neck = rot(L * 0.6, -bodyH * 0.6)
  const na = -(0.95 + Q.headUp * 0.55) + Q.headA * 0.5
  const head = P2(neck.x + Math.cos(na) * h * 0.26, neck.y + Math.sin(na) * h * 0.26)
  let g = Math.max(...legs.map((l) => l[2].y + h * 0.02), bodyC.y + bodyH * 0.5)
  if (sit) g = Math.max(g, B0.y + bodyH * 0.45)
  ctx.save(); ctx.translate(0, -g)
  const hr = h * (goat ? 0.14 : 0.18)
  const lw = h * (goat ? 0.075 : 0.115)
  const fill = (fn, f, part) => S.fill(ctx, fn, f, part)
  // far legs, tail, body, near legs
  for (const i of [0, 2]) fill((x) => tube(x, curve(legs[i][0], legs[i][1], legs[i][2], 4), [lw, lw * 0.8]), c.dark, 'leg')
  const tb = rot(-L * 0.12, -bodyH * 0.35), ta = Q.tailA
  const tailPts = curve(tb, P2(tb.x - Math.cos(ta) * h * 0.17, tb.y + Math.sin(ta) * h * 0.17 - h * 0.03), P2(tb.x - Math.cos(ta * 1.2) * h * (goat ? 0.18 : 0.34), tb.y + Math.sin(ta * 1.2) * h * (goat ? 0.18 : 0.34)), 6)
  fill((x) => tube(x, tailPts, goat ? [h * 0.07, h * 0.04] : [h * 0.1, h * 0.12, h * 0.06]), goat ? c.body : c.light, 'tail')
  const by = Q.br * h * 0.006
  fill((x) => ellipsePath(x, bodyC.x, bodyC.y + by, L * 0.44, bodyH * 0.62 + by, Q.bodyA), c.body, 'body')
  if (c.chest) fill((x) => ellipsePath(x, rot(L * 0.6, bodyH * 0.05).x, rot(L * 0.6, bodyH * 0.05).y, L * 0.12, bodyH * 0.42, Q.bodyA + 0.3), c.chest, 'patch')
  if (c.patch) fill((x) => ellipsePath(x, bodyC.x - L * 0.12, bodyC.y - bodyH * 0.08, L * 0.22, bodyH * 0.32, Q.bodyA - 0.2), c.patch, 'patch')
  for (const i of [1, 3]) fill((x) => tube(x, curve(legs[i][0], legs[i][1], legs[i][2], 4), [lw * 1.1, lw * 0.85]), c.body, 'leg')
  for (const i of [1, 3]) { const f = legs[i][2]; fill((x) => ellipsePath(x, f.x + lw * 0.2, f.y + h * 0.005, lw * 0.6, h * 0.025), goat ? c.nose : c.body, 'paw') }
  // neck and head
  fill((x) => tube(x, curve(rot(L * 0.4, -bodyH * 0.1), neck, head, 5), [h * 0.26, h * 0.2, h * 0.15]), c.body, 'neck')
  ctx.save(); ctx.translate(head.x, head.y); ctx.rotate(Q.headA * 0.5 - Q.headUp * 0.25)
  if (goat) { // horns back, ears out sideways
    fill((x) => tube(x, curve(P2(-hr * 0.1, -hr * 0.7), P2(-hr * 0.7, -hr * 1.5), P2(-hr * 1.4, -hr * 1.1), 5), [hr * 0.28, hr * 0.12]), c.horn, 'horn')
    fill((x) => ellipsePath(x, -hr * 0.55, -hr * 0.15, hr * 0.6, hr * 0.22, 0.4 + Q.ears * 0.6), c.dark, 'ear')
  }
  fill((x) => blobPath(x, [P2(-hr, -hr * 0.4), P2(-hr * 0.3, -hr * 1.05), P2(hr * 0.6, -hr * 0.75), P2(hr * (goat ? 1.75 : 1.7), -hr * 0.05), P2(hr * (goat ? 1.6 : 1.75), hr * 0.55), P2(hr * 0.2, hr * 0.95), P2(-hr * 0.8, hr * 0.6)]), c.body, 'head')
  if (c.muzzle) fill((x) => ellipsePath(x, hr * 1.25, hr * 0.3, hr * 0.62, hr * 0.42, 0.1), c.muzzle, 'muzzle')
  if (goat) fill((x) => { x.beginPath(); x.moveTo(hr * 1.0, hr * 0.7); x.quadraticCurveTo(hr * 1.1, hr * 1.5, hr * 0.95, hr * 1.75); x.quadraticCurveTo(hr * 0.7, hr * 1.3, hr * 0.7, hr * 0.75); x.closePath() }, c.light, 'beard')
  // nose, eye, mouth
  ctx.fillStyle = c.nose; ellipsePath(ctx, hr * (goat ? 1.62 : 1.72), hr * 0.05, hr * 0.17, hr * 0.13); ctx.fill()
  const ex = hr * 0.45, ey = -hr * 0.3
  ctx.strokeStyle = c.eye || '#1d140f'; ctx.fillStyle = c.eye || '#1d140f'; ctx.lineCap = 'round'
  if (Q.eyes === 'happy' || (Q.eyes === 'soft' && Q.talk > 0.05)) { ctx.lineWidth = hr * 0.12; ctx.beginPath(); ctx.arc(ex, ey + hr * 0.08, hr * 0.17, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke() }
  else {
    ellipsePath(ctx, ex, ey, hr * 0.15, hr * 0.17 * Math.max(0.12, 1 - Q.blink)); ctx.fill()
    if (Q.blink < 0.5) { ctx.fillStyle = 'rgba(255,255,255,.9)'; ellipsePath(ctx, ex + hr * 0.05, ey - hr * 0.06, hr * 0.05, hr * 0.05); ctx.fill() }
  }
  ctx.lineWidth = hr * 0.08; ctx.strokeStyle = c.nose
  if (Q.talk > 0.03) { ctx.fillStyle = '#5a1e1e'; ctx.beginPath(); ctx.moveTo(hr * 0.75, hr * 0.45); ctx.lineTo(hr * 1.6, hr * 0.35); ctx.lineTo(hr * 1.5, hr * (0.45 + 0.5 * Q.talk)); ctx.quadraticCurveTo(hr * 1.0, hr * (0.55 + 0.45 * Q.talk), hr * 0.75, hr * 0.45); ctx.fill() }
  else { ctx.beginPath(); ctx.moveTo(hr * 1.6, hr * 0.22); ctx.quadraticCurveTo(hr * 1.45, hr * 0.55, hr * 0.95, hr * 0.45); ctx.stroke() }
  if (!goat) { // floppy ear
    const ea = 0.25 + Q.ears * 0.35 + Math.sin(Q.t * 2.3) * 0.06
    fill((x) => { x.save(); x.translate(-hr * 0.2, -hr * 0.55); x.rotate(ea); blobPath(x, [P2(-hr * 0.2, 0), P2(hr * 0.35, -hr * 0.1), P2(hr * 0.3, hr * 0.9), P2(-hr * 0.05, hr * 1.15), P2(-hr * 0.45, hr * 0.7)]); x.restore() }, c.dark, 'ear')
  }
  ctx.restore()
  ctx.restore()
}
// END RIG

// ---------------------------------------------------------------------------
// Brazil: bold modernism. Flat saturated blocks (green, yellow, blue, pink),
// no stitches or textures, only a soft darker edge so overlapping blocks read.
// ---------------------------------------------------------------------------
export const palette = {
  green: '#1f9a5f', yellow: '#f6c43a', blue: '#2350b4', pink: '#ec5f97', orange: '#f28a2e', teal: '#2fb3a3',
  white: '#fbf6ea', black: '#1a1614', wave: ['#1a1614', '#fbf6ea'], sky: '#7cc6e8',
  skin: ['#c98b5e', '#d69a6a', '#a8704a', '#6e4128', '#8a5a3c', '#b57a52'],
}
const pal = palette
const PATTERNS = {
  // the Copacabana promenade wave, black on white
  waves: (c) => { c.width = 40; c.height = 24; const x = c.getContext('2d'); x.fillStyle = pal.white; x.fillRect(0, 0, 40, 24); x.strokeStyle = pal.black; x.lineWidth = 5
    for (const y0 of [4, 16]) { x.beginPath(); for (let i = 0; i <= 40; i += 2) x.lineTo(i, y0 + Math.sin((i / 40) * TAU) * 3.5); x.stroke() } return c },
  floral: (c) => { c.width = c.height = 22; const x = c.getContext('2d'); x.fillStyle = pal.pink; x.fillRect(0, 0, 22, 22)
    for (const [a, b] of [[5, 5], [16, 15]]) { x.fillStyle = pal.white; for (let k = 0; k < 5; k++) { const an = (k / 5) * TAU; x.beginPath(); x.arc(a + Math.cos(an) * 2.2, b + Math.sin(an) * 2.2, 1.7, 0, TAU); x.fill() } x.fillStyle = pal.yellow; x.beginPath(); x.arc(a, b, 1.3, 0, TAU); x.fill() } return c },
  bigFloral: (c) => { c.width = c.height = 30; const x = c.getContext('2d'); x.fillStyle = '#8e3fa8'; x.fillRect(0, 0, 30, 30)
    for (const [a, b, col] of [[8, 8, pal.pink], [22, 21, pal.orange]]) { x.fillStyle = col; for (let k = 0; k < 6; k++) { const an = (k / 6) * TAU; x.beginPath(); x.arc(a + Math.cos(an) * 3.4, b + Math.sin(an) * 3.4, 2.6, 0, TAU); x.fill() } x.fillStyle = pal.yellow; x.beginPath(); x.arc(a, b, 2, 0, TAU); x.fill() } return c },
}
const fillOf = (ctx, f) => (PATTERNS[f] ? patternFor(ctx, 'br-' + f, PATTERNS[f]) : f)

const S = {
  handK: 1.35,
  face: { ink: '#1a1210', eye: 'dot', eyeW: 0.12, eyeH: 0.15, shine: true, blush: 'rgba(240,80,110,.45)', nose: 'hook', noseCol: 'rgba(60,25,15,.55)', mouthW: 0.22, lip: '#4a1a14', mouthIn: '#5a1020' },
  fill(ctx, fn, fill, part) {
    fn(ctx)
    ctx.fillStyle = fillOf(ctx, fill); ctx.fill()
    if (part !== 'tiny') { ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(26,18,16,.32)'; ctx.lineJoin = 'round'; ctx.stroke() }
  },
  after(ctx, P, J, part, a) {
    const R = J.M.R, c = P.look
    if (part === 'start') { // a flat colour shadow disc, modernist poster style
      ctx.fillStyle = 'rgba(26,18,16,.16)'; ellipsePath(ctx, J.hip.x, 0, P.h * 0.16, P.h * 0.025); ctx.fill()
    }
    if (part === 'torso') {
      if (c.apron) { const top = mix(J.shB, J.shF, 0.5); this.fill(ctx, (x) => { x.beginPath(); x.moveTo(top.x - R * 0.55, top.y + R * 0.35); x.lineTo(top.x + R * 0.55, top.y + R * 0.35); x.lineTo(top.x + R * 1.25, top.y + R * 4.4); x.quadraticCurveTo(top.x, top.y + R * 4.7, top.x - R * 1.25, top.y + R * 4.4); x.closePath() }, pal.white, 'apron') }
      if (c.badge) { const p = mix(J.shF, a.hF, 0.3); this.fill(ctx, (x) => { x.beginPath(); x.rect(p.x - R * 0.42, p.y, R * 0.32, R * 0.42) }, pal.white, 'tiny'); this.fill(ctx, (x) => { x.beginPath(); x.rect(p.x - R * 0.42, p.y, R * 0.32, R * 0.1) }, pal.blue, 'tiny') }
      if (c.vneck) { const n = J.S; this.fill(ctx, (x) => polyPath(x, [P2(n.x - R * 0.35, n.y), P2(n.x + R * 0.35, n.y), P2(n.x, n.y + R * 0.5)]), c.skin, 'tiny') }
    }
    if (part === 'neck' && c.tape) { // Dona Cida's measuring tape
      const n = J.S
      this.fill(ctx, (x) => { x.beginPath(); x.moveTo(n.x - R * 0.5, n.y - R * 0.1); x.lineTo(n.x - R * 0.6, n.y + R * 1.6); x.lineTo(n.x - R * 0.42, n.y + R * 1.6); x.lineTo(n.x - R * 0.3, n.y + R * 0.1); x.lineTo(n.x + R * 0.3, n.y + R * 0.1); x.lineTo(n.x + R * 0.42, n.y + R * 1.3); x.lineTo(n.x + R * 0.6, n.y + R * 1.3); x.lineTo(n.x + R * 0.5, n.y - R * 0.1); x.closePath() }, pal.yellow, 'tape')
    }
    if (part === 'headBack' && c.bun) this.fill(ctx, (x) => ellipsePath(x, R * 0.1, -R * 1.0, R * 0.5, R * 0.42), c.hair.fill, 'hair')
    if (part === 'headBack' && c.ponytail) this.fill(ctx, (x) => tube(x, curve(P2(-R * 0.6, -R * 0.6), P2(-R * 1.25, R * 0.2), P2(-R * 1.0, R * 1.5), 6), [R * 0.55, R * 0.35]), c.hair.fill, 'hair')
    if (part === 'face' && c.moustache) this.fill(ctx, (x) => { x.beginPath(); x.moveTo(R * 0.12, R * 0.36); x.quadraticCurveTo(-R * 0.35, R * 0.3, -R * 0.38, R * 0.52); x.quadraticCurveTo(-R * 0.1, R * 0.42, R * 0.13, R * 0.45); x.quadraticCurveTo(R * 0.4, R * 0.42, R * 0.62, R * 0.52); x.quadraticCurveTo(R * 0.6, R * 0.3, R * 0.12, R * 0.36); x.closePath() }, c.moustache, 'tiny')
    if (part === 'head') {
      if (c.glasses) { ctx.strokeStyle = '#3a1a2a'; ctx.lineWidth = R * 0.07; for (const s of [-1, 1]) { ellipsePath(ctx, R * 0.12 + s * R * 0.36, R * 0.1, R * 0.24, R * 0.2); ctx.stroke() } ctx.beginPath(); ctx.moveTo(R * 0.0, R * 0.08); ctx.lineTo(R * 0.24, R * 0.08); ctx.stroke() }
      if (c.bakerCap) this.fill(ctx, (x) => { x.beginPath(); x.moveTo(-R * 0.95, -R * 0.45); x.lineTo(-R * 0.9, -R * 1.15); x.quadraticCurveTo(0, -R * 1.45, R * 0.9, -R * 1.15); x.lineTo(R * 0.95, -R * 0.45); x.quadraticCurveTo(0, -R * 0.6, -R * 0.95, -R * 0.45); x.closePath() }, pal.white, 'hat')
      if (c.cap) { this.fill(ctx, (x) => { x.beginPath(); x.moveTo(-R * 1.02, -R * 0.35); x.bezierCurveTo(-R * 1.0, -R * 1.35, R * 1.0, -R * 1.35, R * 1.02, -R * 0.35); x.closePath() }, c.cap, 'hat')
        this.fill(ctx, (x) => { x.beginPath(); x.moveTo(R * 0.2, -R * 0.4); x.quadraticCurveTo(R * 1.2, -R * 0.55, R * 1.65, -R * 0.3); x.lineTo(R * 1.0, -R * 0.3); x.closePath() }, pal.yellow, 'hat') }
    }
    if (part === 'handF' && HOLD_OF(P)) prop(ctx, HOLD_OF(P), a.hand, R, this, J)
  },
}
let HOLD = null
const HOLD_OF = (P) => HOLD || P.hold
function prop(ctx, what, hand, R, S, J) {
  const up = J.p.armF[1] > 2.2
  if (what === 'phone') {
    ctx.save(); ctx.translate(hand.x, hand.y); ctx.rotate(up ? -0.6 : -0.15)
    S.fill(ctx, (x) => { x.beginPath(); x.roundRect(-R * 0.2, -R * 0.62, R * 0.4, R * 0.7, R * 0.06) }, pal.black, 'prop')
    ctx.fillStyle = 'rgba(124,198,232,.95)'; ctx.fillRect(-R * 0.15, -R * 0.56, R * 0.3, R * 0.55)
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = R * 0.025; ctx.beginPath(); ctx.moveTo(-R * 0.13, -R * 0.4); ctx.lineTo(R * 0.05, -R * 0.2); ctx.moveTo(-R * 0.05, -R * 0.55); ctx.lineTo(R * 0.13, -R * 0.33); ctx.stroke() // the mended crack
    ctx.restore()
  }
  if (what === 'bread') S.fill(ctx, (x) => ellipsePath(x, hand.x + R * 0.3, hand.y - R * 0.15, R * 0.75, R * 0.32, -0.2), '#d98a3a', 'prop')
  if (what === 'cake') { S.fill(ctx, (x) => { x.beginPath(); x.rect(hand.x - R * 0.5, hand.y - R * 0.6, R * 1.1, R * 0.5) }, pal.pink, 'prop'); S.fill(ctx, (x) => { x.beginPath(); x.rect(hand.x - R * 0.5, hand.y - R * 0.72, R * 1.1, R * 0.16) }, pal.white, 'prop') }
  if (what === 'bag') S.fill(ctx, (x) => { x.beginPath(); x.roundRect(hand.x - R * 0.55, hand.y + R * 0.15, R * 1.1, R * 0.85, R * 0.18) }, pal.orange, 'prop')
}

export const people = {
  bia: { name: 'bia', label: 'Bia', age: 10, kid: true, h: 272, bounce: 1, limbK: 1.15,
    look: { skin: pal.skin[0], hair: { back: 'long', front: 'part', fill: '#2a1a14' }, top: { fill: 'floral', sleeve: 0.3 }, bottom: { type: 'shorts', fill: pal.yellow }, shoes: pal.white } },
  davi: { name: 'davi', label: 'Davi', age: 8, kid: true, h: 240, bounce: 1, limbK: 1.15, hold: 'phone',
    look: { skin: pal.skin[1], hair: { front: 'messy', fill: '#5a3420' }, top: { fill: pal.blue, sleeve: 0.3 }, bottom: { type: 'shorts', fill: pal.green }, shoes: pal.yellow } },
  mae: { name: 'mae', label: 'Mae (Lucia)', h: 404, bounce: 1, limbK: 1.2,
    look: { skin: pal.skin[2], hair: { front: 'part', fill: '#2a1a14' }, bun: true, top: { fill: pal.teal, sleeve: 0.35 }, vneck: true, badge: true, bottom: { type: 'pants', fill: pal.teal }, shoes: pal.white } },
  seujorge: { name: 'seujorge', label: 'Seu Jorge, the baker', h: 430, build: 1.3, bounce: 1, limbK: 1.15, hold: 'bread',
    look: { skin: pal.skin[3], hair: { front: 'short', fill: '#3a2e28' }, moustache: '#d9d2c8', bakerCap: true, apron: true, top: { fill: pal.yellow, sleeve: 0.35 }, bottom: { type: 'pants', fill: pal.blue }, shoes: '#3a2418' } },
  cida: { name: 'cida', label: 'Dona Cida', h: 372, build: 1.12, bounce: 1, limbK: 1.15, stoop: 0.03,
    look: { skin: pal.skin[4], hair: { front: 'curly', fill: '#dcd6ce' }, glasses: true, tape: true, top: { fill: 'bigFloral', sleeve: 0.45 }, bottom: { type: 'skirt', fill: 'bigFloral', hem: 0.78 }, legs: pal.skin[4], shoes: pal.pink } },
  beto: { name: 'beto', label: 'Tio Beto', h: 428, build: 0.86, bounce: 1, limbK: 1.15,
    look: { skin: pal.skin[5], hair: { front: 'short', fill: '#1a1210' }, cap: pal.green, top: { fill: 'waves', sleeve: 0.35 }, bottom: { type: 'pants', fill: '#2f4a8a' }, shoes: '#d8402f' } },
}

export function drawPerson(ctx, who, opts = {}) {
  const P = people[who]
  if (!P) return
  const { x = 0, y = 0, scale = 1, facing = 1 } = opts
  ctx.save()
  ctx.translate(x, y); ctx.scale(scale * (facing < 0 ? -1 : 1), scale)
  HOLD = opts.hold || null
  drawHuman(ctx, P, solve(P, opts), opts, S)
  HOLD = null
  ctx.restore()
}
