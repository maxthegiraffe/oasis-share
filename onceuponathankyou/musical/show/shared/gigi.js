// Gigi, the lantern giraffe: a frame of bent cane and stretched silk lit from inside, her giraffe pattern
// glowing warm amber, round glasses, a gem on her forehead, seven chakra lights down her neck (violet at the
// head to red at the base), moved on long rods by three small puppeteers in black.
//
//   drawGigi(ctx, { x, y, scale, t, neck, sing, lookX })
//     x, y    her feet (the floor under the lantern), in ctx units
//     scale   1 = about 1000 units tall when upright (tufts to floor), the lantern body about 560 wide
//     t       seconds (pure: the same t always draws the same frame)
//     neck    0 upright .. 1 fully lowered (toward the side of lookX; lookX 0 bows straight forward)
//     sing    0..1: the forehead gem and the chakra lights glow and pulse with it (pass stage.amp("gigi", t))
//     lookX   -1..1: where she looks (and which way she lowers her neck)
//
// Her mouth NEVER moves: the smile is drawn the same way at every t, whatever `sing` is.

const TAU = Math.PI * 2
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
const lerp = (a, b, k) => a + (b - a) * k
const mix = (p, q, k) => ({ x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k) })

function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let r = Math.imul(a ^ (a >>> 15), 1 | a)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}
function hash(n, s = 0) {
  let h = Math.imul((n | 0) ^ Math.imul(s | 0, 0x9e3779b1), 0x85ebca6b)
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

export const CHAKRAS = ['#b45cff', '#6a5cff', '#3fa2ff', '#3ee07e', '#ffe14d', '#ff9a2e', '#ff3d3d']

// ---------- static geometry, built once ----------

// Body: a seated lantern, wide hem on the floor, narrowing to the shoulders where the neck goes in.
const BODY_TOP = -360
const SIDE = [{ x: 262, y: 0 }, { x: 282, y: -165 }, { x: 196, y: -318 }, { x: 102, y: -362 }] // right side, bottom to top
function bez(p0, p1, p2, p3, k) {
  const u = 1 - k
  return {
    x: u * u * u * p0.x + 3 * u * u * k * p1.x + 3 * u * k * k * p2.x + k * k * k * p3.x,
    y: u * u * u * p0.y + 3 * u * u * k * p1.y + 3 * u * k * k * p2.y + k * k * k * p3.y,
  }
}
function bezD(p0, p1, p2, p3, k) {
  const u = 1 - k
  return {
    x: 3 * u * u * (p1.x - p0.x) + 6 * u * k * (p2.x - p1.x) + 3 * k * k * (p3.x - p2.x),
    y: 3 * u * u * (p1.y - p0.y) + 6 * u * k * (p2.y - p1.y) + 3 * k * k * (p3.y - p2.y),
  }
}
// half width of the body at height y (y from 0 to BODY_TOP)
const HW = []
for (let i = 0; i <= 60; i++) { const p = bez(SIDE[0], SIDE[1], SIDE[2], SIDE[3], i / 60); HW.push(p) }
function halfWidth(y) {
  for (let i = 1; i < HW.length; i++) {
    if (HW[i].y <= y) { const a = HW[i - 1], b = HW[i]; return lerp(a.x, b.x, (y - a.y) / (b.y - a.y || 1)) }
  }
  return HW[HW.length - 1].x
}
function bodyPath(ctx) {
  const [a, b, c, d] = SIDE
  ctx.beginPath()
  ctx.moveTo(-a.x, 0)
  // hem: a soft scallop between the cane ribs
  const ribsX = [-262, -175, -87, 0, 87, 175, 262]
  for (let i = 1; i < ribsX.length; i++) ctx.quadraticCurveTo((ribsX[i - 1] + ribsX[i]) / 2, 10, ribsX[i], 0)
  ctx.bezierCurveTo(b.x, b.y, c.x, c.y, d.x, d.y)
  ctx.bezierCurveTo(55, -398, -55, -398, -d.x, d.y)
  ctx.bezierCurveTo(-c.x, c.y, -b.x, b.y, -a.x, 0)
  ctx.closePath()
}

// Irregular giraffe patches (rounded polygons), as unit shapes.
function makePatch(r) {
  const n = 6 + Math.floor(r() * 3), pts = []
  const rot = r() * TAU
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * TAU + (r() - 0.5) * 0.5
    const rr = 0.72 + r() * 0.34
    pts.push({ x: Math.cos(a) * rr, y: Math.sin(a) * rr * (0.8 + r() * 0.25) })
  }
  return pts
}
function patchPath(ctx, pts, cx, cy, sx, sy, rot) {
  const c = Math.cos(rot), s = Math.sin(rot)
  const P = pts.map(p => ({ x: cx + (p.x * sx) * c - (p.y * sy) * s, y: cy + (p.x * sx) * s + (p.y * sy) * c }))
  const n = P.length, k = 0.22
  const at = (a, b, u) => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u })
  const s0 = at(P[n - 1], P[0], 1 - k)
  ctx.moveTo(s0.x, s0.y)
  for (let i = 0; i < n; i++) {
    const p = P[i], q = P[(i + 1) % n], a = at(p, q, k), b = at(p, q, 1 - k)
    ctx.quadraticCurveTo(p.x, p.y, a.x, a.y)
    ctx.lineTo(b.x, b.y)
  }
  ctx.closePath()
}

const R = rng(20261220)
const BODY_PATCHES = []
for (let gy = -24; gy > -420; gy -= 64) {
  const row = Math.round(-gy / 64)
  for (let gx = -320; gx <= 320; gx += 76) {
    const x = gx + (row % 2) * 38 + (R() - 0.5) * 22, y = gy + (R() - 0.5) * 18
    if (Math.abs(x) > halfWidth(Math.max(y, BODY_TOP)) + 30) continue
    BODY_PATCHES.push({ x, y, s: 31 + R() * 6, rot: R() * TAU, pts: makePatch(R) })
  }
}
const NECK_PATCHES = []
for (let i = 0; i < 15; i++) {
  for (let j = -1; j <= 1; j++) {
    NECK_PATCHES.push({ s: (i + 0.5 + (j === 0 ? 0.5 : 0) + (R() - 0.5) * 0.3) / 15.5, u: j * 0.62 + (R() - 0.5) * 0.16, k: 0.85 + R() * 0.3, pts: makePatch(R) })
  }
}
const HEAD_PATCHES = [
  { x: -62, y: -62, s: 20 }, { x: 64, y: -58, s: 19 }, { x: -78, y: 12, s: 16 }, { x: 80, y: 16, s: 17 },
  { x: -30, y: -96, s: 14 }, { x: 34, y: -98, s: 13 }, { x: -60, y: 62, s: 13 }, { x: 62, y: 64, s: 12 },
].map(p => ({ ...p, rot: R() * TAU, pts: makePatch(R) }))

// ---------- the neck curve ----------

function neckCurve(t, neck, lookX) {
  const n = clamp(neck), side = clamp(Math.abs(lookX)), dir = lookX
  const sway = Math.sin(t * 0.55) * 7 + Math.sin(t * 0.23 + 1) * 4
  const B = { x: sway * 0.4, y: -330 }
  const H0 = { x: lookX * 34 + sway * 1.6, y: -815 + Math.sin(t * 0.9) * 5 }
  const Hside = { x: dir * 440, y: -410 }
  const Hfwd = { x: sway, y: -520 }
  const H1 = mix(Hfwd, Hside, side)
  // the head travels along an arc: out a little first, then down
  const Hc = { x: lerp(H0.x, H1.x, 0.75), y: lerp(H0.y, -860, side) }
  const u = 1 - n
  const H = { x: u * u * H0.x + 2 * u * n * Hc.x + n * n * H1.x, y: u * u * H0.y + 2 * u * n * Hc.y + n * n * H1.y + Math.sin(t * 0.9) * 4 * n }
  const C1side = { x: B.x + dir * 60 * n, y: B.y - (250 + 230 * n) }
  const C2side = { x: H.x + lerp(0, -dir * 175, n), y: H.y + lerp(250, -210, n) }
  const C1 = mix(mix(B, H, 0.34), C1side, Math.max(side, 1 - n))
  const C2 = mix(mix(B, H, 0.7), C2side, Math.max(side, 1 - n))
  return { B, C1, C2, H, n, side, dir }
}

function neckSample(nc, s) {
  const p = bez(nc.B, nc.C1, nc.C2, nc.H, s)
  const d = bezD(nc.B, nc.C1, nc.C2, nc.H, s)
  const l = Math.hypot(d.x, d.y) || 1
  const w = lerp(150, 80, Math.pow(s, 0.6))
  return { x: p.x, y: p.y, tx: d.x / l, ty: d.y / l, nx: -d.y / l, ny: d.x / l, w }
}

// ---------- drawing ----------

function silkGradient(ctx, cx, cy, r, f) {
  const g = ctx.createRadialGradient(cx, cy, r * 0.05, cx, cy, r)
  g.addColorStop(0, `rgb(255,${Math.round(244 * f)},${Math.round(205 * f)})`)
  g.addColorStop(0.35, '#ffd27e')
  g.addColorStop(0.72, '#f0a443')
  g.addColorStop(1, '#b8621f')
  return g
}

function glow(ctx, x, y, r, color, a) {
  if (a <= 0) return
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color.replace('A', a.toFixed(3)))
  g.addColorStop(1, color.replace('A', '0'))
  ctx.fillStyle = g
  ctx.fillRect(x - r, y - r, r * 2, r * 2)
}

function hexA(hex, a) {
  const v = parseInt(hex.slice(1), 16)
  return `rgba(${v >> 16},${(v >> 8) & 255},${v & 255},${a})`
}

function drawBody(ctx, t, f) {
  ctx.save()
  bodyPath(ctx)
  ctx.fillStyle = silkGradient(ctx, 0, -200, 350, f)
  ctx.fill()
  ctx.clip()
  // patches, darker where the silk is thicker, with a lighter heart
  ctx.beginPath()
  for (const p of BODY_PATCHES) patchPath(ctx, p.pts, p.x, p.y, p.s * 1.15, p.s, p.rot)
  ctx.fillStyle = 'rgba(176,84,24,0.62)'
  ctx.fill()
  ctx.beginPath()
  for (const p of BODY_PATCHES) patchPath(ctx, p.pts, p.x, p.y - 2, p.s * 0.7, p.s * 0.58, p.rot)
  ctx.fillStyle = 'rgba(214,118,40,0.45)'
  ctx.fill()
  // folded front legs: two arched panels of brighter silk
  for (const sx of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(sx * 232, 0)
    ctx.bezierCurveTo(sx * 232, -110, sx * 190, -160, sx * 140, -160)
    ctx.bezierCurveTo(sx * 90, -160, sx * 52, -100, sx * 42, 0)
    ctx.fillStyle = 'rgba(255,226,160,0.22)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(92,52,22,0.75)'
    ctx.lineWidth = 3.2
    ctx.stroke()
  }
  // inner light: a warm bloom from the lamp inside
  ctx.globalCompositeOperation = 'lighter'
  glow(ctx, 0, -210, 240, 'rgba(255,200,120,A)', 0.22 * f)
  ctx.globalCompositeOperation = 'source-over'
  // cane hoops
  ctx.strokeStyle = 'rgba(88,48,20,0.8)'
  ctx.lineWidth = 3.4
  for (const hy of [-62, -150, -235, -305]) {
    const hw = halfWidth(hy)
    ctx.beginPath()
    ctx.moveTo(-hw - 4, hy)
    ctx.quadraticCurveTo(0, hy + 34, hw + 4, hy)
    ctx.stroke()
  }
  // cane ribs, from the shoulders to the hem
  ctx.lineWidth = 3
  for (const k of [-1, -0.62, -0.25, 0.25, 0.62, 1]) {
    ctx.beginPath()
    ctx.moveTo(k * 78, -392 + Math.abs(k) * 16)
    ctx.bezierCurveTo(k * 190, -270, k * 280, -140, k * 262, 0)
    ctx.stroke()
  }
  ctx.restore()
  // outer edge: thin cane outline
  bodyPath(ctx)
  ctx.strokeStyle = 'rgba(96,52,20,0.9)'
  ctx.lineWidth = 4
  ctx.stroke()
}

function drawNeck(ctx, nc, t, f, sing) {
  const N = 30, L = [], Rr = []
  for (let i = 0; i <= N; i++) {
    const q = neckSample(nc, i / N)
    L.push({ x: q.x + q.nx * q.w / 2, y: q.y + q.ny * q.w / 2 })
    Rr.push({ x: q.x - q.nx * q.w / 2, y: q.y - q.ny * q.w / 2 })
  }
  const path = () => {
    ctx.beginPath()
    ctx.moveTo(L[0].x, L[0].y)
    for (const p of L) ctx.lineTo(p.x, p.y)
    for (let i = Rr.length - 1; i >= 0; i--) ctx.lineTo(Rr[i].x, Rr[i].y)
    ctx.closePath()
  }
  // mane: soft tufts along the outer edge
  const maneSide = nc.dir > 0.15 ? -1 : 1
  const edge = maneSide > 0 ? L : Rr
  ctx.beginPath()
  for (let i = 2; i < N; i++) {
    const q = neckSample(nc, i / N), o = maneSide > 0 ? 1 : -1
    const len = 16 + hash(i, 3) * 8 + Math.sin(t * 1.3 + i * 0.5) * 2
    const ex = edge[i].x - o * q.nx * 4, ey = edge[i].y - o * q.ny * 4
    ctx.moveTo(ex - q.tx * 9, ey - q.ty * 9)
    ctx.quadraticCurveTo(ex + o * q.nx * len * 1.1, ey + o * q.ny * len * 1.1, ex + q.tx * 12 + o * q.nx * len * 0.5, ey + q.ty * 12 + o * q.ny * len * 0.5)
    ctx.lineTo(ex + q.tx * 9, ey + q.ty * 9)
  }
  ctx.fillStyle = '#93421a'
  ctx.fill()
  ctx.strokeStyle = 'rgba(70,30,12,0.6)'
  ctx.lineWidth = 1.5
  ctx.stroke()

  ctx.save()
  path()
  const mid = neckSample(nc, 0.5)
  const g = ctx.createLinearGradient(mid.x - mid.nx * 70, mid.y - mid.ny * 70, mid.x + mid.nx * 70, mid.y + mid.ny * 70)
  g.addColorStop(0, '#c56d26')
  g.addColorStop(0.5, `rgb(255,${Math.round(220 * f)},${Math.round(150 * f)})`)
  g.addColorStop(1, '#c56d26')
  ctx.fillStyle = g
  ctx.fill()
  ctx.clip()
  // patches follow the curve
  ctx.beginPath()
  for (const p of NECK_PATCHES) {
    const q = neckSample(nc, clamp(p.s, 0, 1))
    const cx = q.x + q.nx * p.u * q.w / 2, cy = q.y + q.ny * p.u * q.w / 2
    patchPath(ctx, p.pts, cx, cy, q.w * 0.26 * p.k, q.w * 0.2 * p.k, Math.atan2(q.ty, q.tx))
  }
  ctx.fillStyle = 'rgba(172,80,22,0.6)'
  ctx.fill()
  // cane rings across the neck, and two long canes inside the edges
  ctx.strokeStyle = 'rgba(88,48,20,0.75)'
  ctx.lineWidth = 3
  for (const s of [0.18, 0.38, 0.58, 0.78, 0.94]) {
    const q = neckSample(nc, s)
    ctx.beginPath()
    ctx.moveTo(q.x + q.nx * q.w / 2, q.y + q.ny * q.w / 2)
    ctx.quadraticCurveTo(q.x - q.tx * 12, q.y - q.ty * 12, q.x - q.nx * q.w / 2, q.y - q.ny * q.w / 2)
    ctx.stroke()
  }
  for (const u of [-0.8, 0.8]) {
    ctx.beginPath()
    for (let i = 0; i <= N; i++) {
      const q = neckSample(nc, i / N)
      const x = q.x + q.nx * u * q.w / 2, y = q.y + q.ny * u * q.w / 2
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
    }
    ctx.stroke()
  }
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 4; i++) {
    const q = neckSample(nc, 0.15 + i * 0.25)
    glow(ctx, q.x, q.y, 80, 'rgba(255,190,110,A)', 0.16 * f)
  }
  ctx.restore()
  path()
  ctx.strokeStyle = 'rgba(96,52,20,0.9)'
  ctx.lineWidth = 3.5
  ctx.stroke()
}

function drawChakras(ctx, nc, t, sing) {
  ctx.save()
  // on the part of the neck the head does not hide: under the chin upright, nearly to the head when bent aside
  const top = lerp(0.6, 0.84, nc.n * nc.side), bottom = 0.1
  for (let k = 0; k < 7; k++) {
    const s = top - (k / 6) * (top - bottom)
    const q = neckSample(nc, s)
    const col = CHAKRAS[k]
    // a slow breath travelling up the neck; when she sings, a brighter wave runs up with her voice
    const breathe = 0.55 + 0.25 * Math.sin(t * 1.5 + k * 0.7)
    const wave = sing * (0.55 + 0.45 * Math.sin(t * 6 + k * 0.9))
    const a = clamp(breathe + wave)
    ctx.globalCompositeOperation = 'lighter'
    glow(ctx, q.x, q.y, 30 + 26 * a, hexA(col, 'A'), 0.55 * a + 0.1)
    ctx.globalCompositeOperation = 'source-over'
    ctx.beginPath()
    ctx.arc(q.x, q.y, 9.5, 0, TAU)
    ctx.fillStyle = col
    ctx.fill()
    ctx.beginPath()
    ctx.arc(q.x - 2.5, q.y - 3, 4, 0, TAU)
    ctx.fillStyle = `rgba(255,255,255,${0.55 + 0.4 * a})`
    ctx.fill()
    ctx.strokeStyle = 'rgba(90,50,20,0.7)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(q.x, q.y, 10.5, 0, TAU)
    ctx.stroke()
  }
  ctx.restore()
}

// blink schedule: about every 3 to 6 s, 0.16 s long; pure in t
function blinkAmount(t) {
  const period = 4.2
  const k = Math.floor(t / period)
  const at = k * period + 0.4 + hash(k, 11) * 2.8
  const d = Math.abs(t - at)
  const b = d < 0.09 ? 1 - d / 0.09 : 0
  // now and then a double blink
  const at2 = at + 0.32
  const d2 = Math.abs(t - at2)
  const b2 = hash(k, 12) > 0.75 && d2 < 0.08 ? 1 - d2 / 0.08 : 0
  return Math.max(b, b2)
}

function drawHead(ctx, t, f, sing, lookX, neck) {
  // in head space, origin between the eyes, about 260 units tall
  // ears (behind the head)
  const earTw = Math.sin(t * 0.8) * 0.05 + (hash(Math.floor(t / 3.1), 5) > 0.7 ? Math.sin(((t % 3.1) / 3.1) * TAU * 3) * 0.12 * Math.max(0, 1 - (t % 3.1) * 2) : 0)
  for (const sx of [-1, 1]) {
    ctx.save()
    ctx.translate(sx * 78, -58)
    ctx.rotate(sx * (-0.28 + earTw * (sx > 0 ? 1 : -0.6)))
    ctx.beginPath()
    ctx.moveTo(0, -18)
    ctx.quadraticCurveTo(sx * 80, -44, sx * 128, -8)
    ctx.quadraticCurveTo(sx * 80, 30, 0, 18)
    ctx.closePath()
    ctx.fillStyle = silkGradient(ctx, sx * 50, -6, 90, f)
    ctx.fill()
    ctx.strokeStyle = 'rgba(96,52,20,0.9)'
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(sx * 10, -6)
    ctx.quadraticCurveTo(sx * 70, -26, sx * 110, -8)
    ctx.quadraticCurveTo(sx * 70, 14, sx * 10, 6)
    ctx.fillStyle = 'rgba(255,190,170,0.45)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(96,52,20,0.5)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(sx * 118, -8)
    ctx.stroke()
    ctx.restore()
  }
  // ossicones with dark tufts
  for (const sx of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(sx * 30, -96)
    ctx.quadraticCurveTo(sx * 36, -140, sx * 46, -168)
    ctx.lineTo(sx * 64, -164)
    ctx.quadraticCurveTo(sx * 58, -130, sx * 58, -96)
    ctx.closePath()
    ctx.fillStyle = '#f2b55e'
    ctx.fill()
    ctx.strokeStyle = 'rgba(96,52,20,0.9)'
    ctx.lineWidth = 2.5
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(sx * 55, -172, 19, 16, 0, 0, TAU)
    ctx.fillStyle = '#6e3416'
    ctx.fill()
    ctx.beginPath()
    ctx.arc(sx * 50, -177, 6, 0, TAU)
    ctx.fillStyle = 'rgba(200,120,60,0.6)'
    ctx.fill()
  }
  // the head: a broad forehead narrowing to a soft muzzle
  const headPath = () => {
    ctx.beginPath()
    ctx.moveTo(0, -122)
    ctx.bezierCurveTo(70, -122, 102, -84, 100, -30)
    ctx.bezierCurveTo(98, 20, 78, 70, 62, 108)
    ctx.bezierCurveTo(50, 146, 26, 160, 0, 160)
    ctx.bezierCurveTo(-26, 160, -50, 146, -62, 108)
    ctx.bezierCurveTo(-78, 70, -98, 20, -100, -30)
    ctx.bezierCurveTo(-102, -84, -70, -122, 0, -122)
    ctx.closePath()
  }
  ctx.save()
  headPath()
  ctx.fillStyle = silkGradient(ctx, 0, -10, 170, f)
  ctx.fill()
  ctx.clip()
  ctx.beginPath()
  for (const p of HEAD_PATCHES) patchPath(ctx, p.pts, p.x, p.y, p.s * 1.1, p.s, p.rot)
  ctx.fillStyle = 'rgba(176,84,24,0.55)'
  ctx.fill()
  // muzzle: pale silk
  ctx.beginPath()
  ctx.ellipse(0, 112, 60, 52, 0, 0, TAU)
  ctx.fillStyle = 'rgba(255,240,205,0.75)'
  ctx.fill()
  // a fringe of mane hair sweeping across the brow
  ctx.beginPath()
  ctx.moveTo(-20, -126)
  ctx.bezierCurveTo(30, -132, 92, -112, 104, -60)
  ctx.bezierCurveTo(80, -88, 40, -96, 8, -92)
  ctx.bezierCurveTo(-8, -100, -18, -110, -20, -126)
  ctx.fillStyle = '#8c4119'
  ctx.fill()
  ctx.strokeStyle = 'rgba(190,100,50,0.6)'
  ctx.lineWidth = 2
  for (let i = 0; i < 4; i++) {
    ctx.beginPath()
    ctx.moveTo(-6 + i * 14, -118 + i * 3)
    ctx.quadraticCurveTo(50 + i * 8, -110 + i * 6, 90 + i * 2, -70 + i * 4)
    ctx.stroke()
  }
  ctx.restore()
  headPath()
  ctx.strokeStyle = 'rgba(96,52,20,0.9)'
  ctx.lineWidth = 3.5
  ctx.stroke()
  // cane seams across the face
  ctx.strokeStyle = 'rgba(96,52,20,0.35)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(-98, -20); ctx.quadraticCurveTo(0, 6, 98, -20)
  ctx.moveTo(0, -122); ctx.lineTo(0, -88)
  ctx.stroke()

  // nostrils and the smile: drawn identically at every t (her mouth never moves)
  ctx.fillStyle = '#7a3a18'
  for (const sx of [-1, 1]) {
    ctx.beginPath()
    ctx.ellipse(sx * 22, 104, 8, 5, sx * 0.5, 0, TAU)
    ctx.fill()
  }
  ctx.strokeStyle = '#7a3a18'
  ctx.lineWidth = 3.5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-34, 128)
  ctx.quadraticCurveTo(0, 146, 34, 128)
  ctx.stroke()
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(-38, 124); ctx.quadraticCurveTo(-36, 130, -32, 131)
  ctx.moveTo(38, 124); ctx.quadraticCurveTo(36, 130, 32, 131)
  ctx.stroke()
  // cheeks: a little blush light
  ctx.globalCompositeOperation = 'lighter'
  for (const sx of [-1, 1]) glow(ctx, sx * 62, 50, 30, 'rgba(255,120,90,A)', 0.18)
  ctx.globalCompositeOperation = 'source-over'

  // eyes
  const blink = blinkAmount(t)
  const soft = 0.28 * sing + 0.12 * neck          // eyes soften (a happy half-close) when she sings or bends
  const lid = clamp(Math.max(blink, soft))
  const gx = lookX * 6, gy = 3 + neck * 4
  for (const sx of [-1, 1]) {
    const ex = sx * 46, ey = -8
    ctx.save()
    ctx.beginPath()
    ctx.ellipse(ex, ey, 24, 22, 0, 0, TAU)
    ctx.fillStyle = '#fff6e6'
    ctx.fill()
    ctx.clip()
    ctx.beginPath()
    ctx.arc(ex + gx, ey + gy, 15, 0, TAU)
    ctx.fillStyle = '#7a3c12'
    ctx.fill()
    ctx.beginPath()
    ctx.arc(ex + gx, ey + gy, 9, 0, TAU)
    ctx.fillStyle = '#2a120a'
    ctx.fill()
    ctx.beginPath()
    ctx.arc(ex + gx - 5, ey + gy - 6, 4.5, 0, TAU)
    ctx.arc(ex + gx + 5, ey + gy + 4, 2, 0, TAU)
    ctx.fillStyle = '#fff'
    ctx.fill()
    // eyelid comes down from above
    ctx.fillStyle = '#f0b867'
    ctx.fillRect(ex - 30, ey - 30, 60, 8 + 44 * lid)
    ctx.restore()
    // upper lash line, following the lid
    const ly = ey - 22 + 44 * lid
    ctx.strokeStyle = '#3e1c0c'
    ctx.lineWidth = 3.5
    ctx.beginPath()
    ctx.moveTo(ex - 25, Math.min(ly + 6, ey + 2))
    ctx.quadraticCurveTo(ex, ly - 6 + 10 * lid, ex + 25, Math.min(ly + 6, ey + 2))
    ctx.stroke()
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(ex + sx * 22, ly + 2); ctx.lineTo(ex + sx * 32, ly - 6)
    ctx.moveTo(ex + sx * 16, ly - 2); ctx.lineTo(ex + sx * 23, ly - 11)
    ctx.stroke()
    // brows lift a touch while she sings
    ctx.strokeStyle = '#6e3416'
    ctx.lineWidth = 5
    ctx.beginPath()
    const by = ey - 40 - 5 * sing
    ctx.moveTo(ex - sx * 18, by + 6)
    ctx.quadraticCurveTo(ex + sx * 2, by - 6, ex + sx * 24, by + 2)
    ctx.stroke()
  }
  // round glasses
  ctx.strokeStyle = '#5a3a1c'
  ctx.lineWidth = 4
  for (const sx of [-1, 1]) {
    ctx.beginPath()
    ctx.arc(sx * 46, -8, 36, 0, TAU)
    ctx.fillStyle = 'rgba(255,255,240,0.07)'
    ctx.fill()
    ctx.stroke()
    // a glint that slides across the lens now and then
    const gp = ((t * 0.18 + (sx > 0 ? 0.08 : 0)) % 1) * 2 - 0.5
    if (gp > -0.2 && gp < 1.2) {
      ctx.save()
      ctx.beginPath()
      ctx.arc(sx * 46, -8, 34, 0, TAU)
      ctx.clip()
      ctx.globalCompositeOperation = 'lighter'
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'
      ctx.lineWidth = 9
      ctx.beginPath()
      const gx0 = sx * 46 - 40 + gp * 80
      ctx.moveTo(gx0 - 20, -48); ctx.lineTo(gx0 + 20, 32)
      ctx.stroke()
      ctx.restore()
    }
  }
  ctx.beginPath()
  ctx.moveTo(-12, -12); ctx.quadraticCurveTo(0, -20, 12, -12)
  ctx.moveTo(-82, -14); ctx.lineTo(-100, -24)
  ctx.moveTo(82, -14); ctx.lineTo(100, -24)
  ctx.stroke()

  // the forehead gem: violet, glowing and pulsing with her voice
  const gem = { x: 0, y: -70 }
  const pulse = 0.22 + 0.06 * Math.sin(t * 1.3) + sing * (0.7 + 0.3 * Math.sin(t * 9))
  ctx.globalCompositeOperation = 'lighter'
  glow(ctx, gem.x, gem.y, 40 + 90 * sing, 'rgba(200,120,255,A)', clamp(0.25 + 0.75 * pulse))
  glow(ctx, gem.x, gem.y, 20 + 24 * sing, 'rgba(255,235,255,A)', clamp(0.2 + 0.8 * pulse))
  if (sing > 0.05) {
    ctx.strokeStyle = `rgba(230,190,255,${(0.5 * sing).toFixed(3)})`
    ctx.lineWidth = 2
    ctx.beginPath()
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + t * 0.4, r0 = 16, r1 = 22 + (i % 2 ? 40 : 70) * sing
      ctx.moveTo(gem.x + Math.cos(a) * r0, gem.y + Math.sin(a) * r0)
      ctx.lineTo(gem.x + Math.cos(a) * r1, gem.y + Math.sin(a) * r1)
    }
    ctx.stroke()
  }
  ctx.globalCompositeOperation = 'source-over'
  ctx.beginPath()
  ctx.moveTo(gem.x, gem.y - 14); ctx.lineTo(gem.x + 11, gem.y); ctx.lineTo(gem.x, gem.y + 14); ctx.lineTo(gem.x - 11, gem.y)
  ctx.closePath()
  const gg = ctx.createLinearGradient(gem.x - 10, gem.y - 14, gem.x + 10, gem.y + 14)
  gg.addColorStop(0, '#f3dcff')
  gg.addColorStop(0.5, '#b45cff')
  gg.addColorStop(1, '#5a1f9a')
  ctx.fillStyle = gg
  ctx.fill()
  ctx.strokeStyle = '#d9a640'
  ctx.lineWidth = 2.5
  ctx.stroke()
}

// A small puppeteer in black, feet at (px, 0), holding a rod to `attach`.
function drawPuppeteer(ctx, px, attach, t, i, facing, part = 'all') {
  const h = 235
  const step = Math.sin(t * 1.1 + i * 2) * 3
  const sh = { x: px + facing * 6 + step * 0.5, y: -h * 0.78 }
  const dx = attach.x - sh.x, dy = attach.y - sh.y, dl = Math.hypot(dx, dy) || 1
  const ux = dx / dl, uy = dy / dl
  const hand1 = { x: sh.x + ux * 70, y: sh.y + uy * 70 }
  const hand2 = { x: sh.x + ux * 28 + 6, y: sh.y + uy * 28 + 18 }
  const lean = clamp(ux * 0.25, -0.2, 0.2)
  const dark = '#100c14'
  // rod (behind the near hand), with a brass clamp near the top
  const butt = { x: hand2.x - ux * 46, y: hand2.y - uy * 46 }
  ctx.lineCap = 'round'
  if (part !== 'body') {
  ctx.strokeStyle = '#2a1c12'
  ctx.lineWidth = 6
  ctx.beginPath(); ctx.moveTo(butt.x, butt.y); ctx.lineTo(attach.x, attach.y); ctx.stroke()
  ctx.strokeStyle = 'rgba(255,190,110,0.35)'
  ctx.lineWidth = 1.5
  ctx.beginPath(); ctx.moveTo(butt.x, butt.y - 2); ctx.lineTo(attach.x, attach.y - 2); ctx.stroke()
  const cx = lerp(hand1.x, attach.x, 0.82), cy = lerp(hand1.y, attach.y, 0.82)
  ctx.fillStyle = '#b8873a'
  ctx.fillRect(cx - 6, cy - 6, 12, 12)
  }
  if (part === 'rod') return
  // body: a simple silhouette, rim-lit on the side toward the lantern
  ctx.save()
  ctx.translate(px, 0)
  ctx.rotate(lean * 0.3)
  ctx.translate(-px, 0)
  ctx.fillStyle = dark
  ctx.beginPath()
  // legs
  ctx.moveTo(px - 26, 0); ctx.lineTo(px - 18, -h * 0.45); ctx.lineTo(px + 18, -h * 0.45); ctx.lineTo(px + 26 + step, 0)
  ctx.lineTo(px + 10 + step, 0); ctx.lineTo(px, -h * 0.3); ctx.lineTo(px - 10, 0)
  ctx.closePath()
  ctx.fill()
  // shoes
  ctx.fillRect(px - 34, -8, 26, 8)
  ctx.fillRect(px + 10 + step, -8, 26, 8)
  // torso
  ctx.beginPath()
  ctx.moveTo(px - 30, -h * 0.47)
  ctx.quadraticCurveTo(px - 32, -h * 0.72, px - 22, -h * 0.8)
  ctx.lineTo(px + 22, -h * 0.8)
  ctx.quadraticCurveTo(px + 32, -h * 0.72, px + 30, -h * 0.47)
  ctx.closePath()
  ctx.fill()
  // head
  ctx.beginPath()
  ctx.arc(px + facing * 3, -h * 0.89, h * 0.085, 0, TAU)
  ctx.fill()
  ctx.restore()
  // arms reaching up the rod
  ctx.strokeStyle = dark
  ctx.lineWidth = 15
  ctx.beginPath(); ctx.moveTo(sh.x, sh.y + 4); ctx.lineTo(hand1.x, hand1.y); ctx.stroke()
  ctx.lineWidth = 13
  ctx.beginPath(); ctx.moveTo(sh.x - facing * 10, sh.y + 12); ctx.lineTo(hand2.x, hand2.y); ctx.stroke()
  // warm rim light from Gigi
  ctx.strokeStyle = 'rgba(255,180,90,0.45)'
  ctx.lineWidth = 2
  ctx.beginPath()
  const rx = px - facing * 30
  ctx.moveTo(rx, -h * 0.5); ctx.quadraticCurveTo(rx - facing * 2, -h * 0.72, px - facing * 20, -h * 0.8)
  ctx.moveTo(px + facing * 3 - facing * h * 0.08, -h * 0.92); ctx.arc(px + facing * 3, -h * 0.89, h * 0.085, facing > 0 ? Math.PI * 0.8 : -0.2, facing > 0 ? Math.PI * 1.25 : 0.25)
  ctx.stroke()
}

// ---------- public ----------

export function drawGigi(ctx, { x = 0, y = 0, scale = 1, t = 0, neck = 0, sing = 0, lookX = 0 } = {}) {
  neck = clamp(neck)
  sing = clamp(sing)
  lookX = clamp(lookX, -1, 1)
  // candle flicker of the lamp inside her
  const f = 0.97 + 0.02 * Math.sin(t * 7.3) + 0.015 * Math.sin(t * 11.7 + 1) + 0.01 * Math.sin(t * 3.1) + 0.03 * sing
  const nc = neckCurve(t, neck, lookX)
  const headScale = 1.12 * (1 + 0.16 * neck * (1 - nc.side))
  const headTilt = lerp(Math.sin(t * 0.7) * 0.04, lookX * 0.55, neck * nc.side) + lookX * 0.05 * (1 - neck)

  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'

  // light she throws: a halo and a pool on the floor
  ctx.globalCompositeOperation = 'lighter'
  glow(ctx, 0, -360, 760, 'rgba(255,150,60,A)', 0.16 * f)
  glow(ctx, nc.H.x, nc.H.y, 300, 'rgba(255,170,80,A)', 0.12 * f + 0.08 * sing)
  ctx.save()
  ctx.scale(1, 0.14)
  glow(ctx, 0, 0, 560, 'rgba(255,170,80,A)', 0.4 * f)
  ctx.restore()
  ctx.globalCompositeOperation = 'source-over'

  // rods of the back puppeteers attach to the neck and head; compute the points now
  const sL = neckSample(nc, lerp(0.45, 0.3, neck)), sR = neckSample(nc, lerp(0.72, 0.5, neck))
  const edge = (q, side) => {
    const a = { x: q.x + q.nx * q.w / 2, y: q.y + q.ny * q.w / 2 }, b = { x: q.x - q.nx * q.w / 2, y: q.y - q.ny * q.w / 2 }
    return (a.x < b.x) === (side < 0) ? a : b
  }
  const attachL = edge(sL, -1), attachR = edge(sR, 1)

  // the side puppeteers' rods run behind her to the back of the neck
  const PL = [-322, attachL, t, 0, 1], PR = [322, attachR, t, 1, -1]
  drawPuppeteer(ctx, ...PL, 'rod')
  drawPuppeteer(ctx, ...PR, 'rod')

  drawNeck(ctx, nc, t, f, sing)
  drawBody(ctx, t, f)
  drawChakras(ctx, nc, t, sing)

  ctx.save()
  ctx.translate(nc.H.x, nc.H.y)
  ctx.rotate(headTilt)
  ctx.scale(headScale, headScale)
  drawHead(ctx, t, f, sing, lookX, neck)
  ctx.restore()

  // three puppeteers: two at her sides on the neck and head, one in front on the body
  drawPuppeteer(ctx, ...PL, 'body')
  drawPuppeteer(ctx, ...PR, 'body')
  drawPuppeteer(ctx, -36, { x: 150 + Math.sin(t * 0.55) * 6, y: -215 }, t, 2, 1)

  ctx.restore()
}
