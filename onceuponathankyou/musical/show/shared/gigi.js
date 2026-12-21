// gigi.js: Gigi, the enormous lantern-puppet giraffe.
//
//   drawGigi(ctx, {x, y, scale, t, neck, sing, lookX, facing})
//     x, y    her feet (the hem of the lantern) on the floor
//     scale   1 = about 1000 px tall upright (she towers; 0.9 fills a 1080 stage)
//     t       seconds (breathing, sway, blinks, chakra shimmer are pure functions of t)
//     neck    0 upright .. 1 fully lowered (the head comes down to a child's height, about 300*scale off the floor,
//             about 520*scale in front of her)
//     sing    0..1 how loud she is singing: the forehead gem glows and pulses, the chakras shimmer. Pass
//             stage.amp('gigi', t). HER MOUTH NEVER MOVES.
//     lookX   -1..1 where her eyes look (world left/right)
//     facing  1 (default, faces and lowers to the right) or -1 (mirrored)
//
// Also exported: gigiHeadPos(opts) -> {x, y} world position of her muzzle (to place a child under it).

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };

function rng(seed) { // mulberry32
  return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
}

// ---------- palette ----------
const SILK_CORE = '#fff6dc', SILK_MID = '#ffcf7a', SILK_EDGE = '#e8913c', SILK_RIM = '#9c4a17';
const PATCH = 'rgba(190, 92, 28, 0.62)', PATCH_EDGE = 'rgba(140, 58, 14, 0.45)';
const CANE = 'rgba(120, 66, 24, 0.55)', CANE_HI = 'rgba(255, 236, 190, 0.35)';
const HAIR_D = '#7a2e16', HAIR_L = '#c4612f';
const CHAKRA = ['#b56cff', '#6a5cff', '#3aa6ff', '#36e07d', '#ffe04a', '#ff9a2e', '#ff3d3d']; // violet (head) .. red (base)

// ---------- fixed geometry (local units, feet at 0,0, facing +x) ----------
const BODY_TOP = -340, BODY_HW0 = 250, BODY_HW1 = 74;
const bodyHW = (y) => { const k = clamp(-y / -BODY_TOP, 0, 1); return BODY_HW1 + (BODY_HW0 - BODY_HW1) * Math.pow(1 - k, 0.62); };
const NECK_BASE = { x: 6, y: -318 }, NECK_LEN = 480;
const neckW = (s) => lerp(132, 76, s);
const HEAD_S = 1.3; // her head is big and kind, like the reference

// Seeded giraffe patches, made once.
const BODY_PATCHES = (() => {
  const r = rng(7), out = [];
  for (let y = -20; y > BODY_TOP - 10; y -= 58) {
    const row = Math.round(-y / 58);
    for (let x = -280; x <= 280; x += 64) {
      const px = x + (row % 2) * 32 + (r() - 0.5) * 22, py = y + (r() - 0.5) * 18;
      if (Math.abs(px) < bodyHW(py) - 8) out.push({ x: px, y: py, r: 21 + r() * 9, seed: r() * 1000, rot: r() * TAU });
    }
  }
  return out;
})();
const NECK_PATCHES = (() => {
  const r = rng(21), out = [];
  let row = 0;
  for (let s = 0.04; s < 0.97; s += 0.085, row++) {
    for (const u of row % 2 ? [-0.62, 0.02, 0.66] : [-0.32, 0.36]) {
      out.push({ s: s + (r() - 0.5) * 0.02, u: u + (r() - 0.5) * 0.1, r: 0.16 + r() * 0.05, seed: r() * 1000, rot: r() * TAU });
    }
  }
  return out;
})();
const HEAD_PATCHES = (() => {
  const r = rng(99);
  return [[-30, -40, 15], [-50, -5, 12], [-8, -118, 11], [30, -10, 10], [-62, -78, 12], [95, 10, 8], [-20, 22, 9]]
    .map(([x, y, rr]) => ({ x, y, r: rr, seed: r() * 1000, rot: r() * TAU }));
})();

// A rounded, slightly irregular giraffe patch.
function blobPath(ctx, cx, cy, r, seed, rot) {
  const n = 7, pts = [];
  const rr = rng(Math.floor(seed * 7919));
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * TAU, k = 0.74 + rr() * 0.36;
    pts.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]);
  }
  ctx.moveTo((pts[0][0] + pts[n - 1][0]) / 2, (pts[0][1] + pts[n - 1][1]) / 2);
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n];
    ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  }
  ctx.closePath();
}

function glow(ctx, x, y, r, color, a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = a; ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
}
function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}

// ---------- the pose (pure function of opts) ----------
function pose(o) {
  const t = o.t || 0;
  const e = smooth(o.neck || 0);
  const breathe = Math.sin(t * 1.3) * 0.5 + 0.5;
  const a = lerp(0.1, 1.5, e) + Math.sin(t * 0.55) * 0.025 * (1 - e * 0.6) + Math.sin(t * 1.7 + 1) * 0.008;
  const B = { x: NECK_BASE.x, y: NECK_BASE.y - breathe * 3 };
  const T = { x: B.x + NECK_LEN * Math.sin(a), y: B.y - NECK_LEN * Math.cos(a) };
  const C = { x: B.x + NECK_LEN * 0.6 * Math.sin(a * 0.35), y: B.y - NECK_LEN * 0.6 * Math.cos(a * 0.35) };
  const headA = lerp(-0.06, 0.45, e) + Math.sin(t * 0.8 + 2) * 0.03 + Math.sin(t * 0.37) * 0.02;
  return { e, breathe, a, B, C, T, headA };
}
function bez(p, s) { // quadratic B->C->T
  const { B, C, T } = p, u = 1 - s;
  return { x: u * u * B.x + 2 * u * s * C.x + s * s * T.x, y: u * u * B.y + 2 * u * s * C.y + s * s * T.y };
}
function bezTan(p, s) {
  const { B, C, T } = p, u = 1 - s;
  const x = 2 * u * (C.x - B.x) + 2 * s * (T.x - C.x), y = 2 * u * (C.y - B.y) + 2 * s * (T.y - C.y);
  const l = Math.hypot(x, y) || 1; return { x: x / l, y: y / l };
}
// u: -1 front edge (throat) .. +1 back edge (mane side)
function neckPt(p, s, u) {
  const c = bez(p, s), tn = bezTan(p, s), n = { x: tn.y, y: -tn.x }; // n points to the back (left when going up)
  const w = neckW(s) / 2;
  return { x: c.x + n.x * u * w, y: c.y + n.y * u * w };
}
function headToLocal(p, hx, hy) {
  const c = Math.cos(p.headA), s = Math.sin(p.headA);
  hx *= HEAD_S; hy *= HEAD_S;
  return { x: p.T.x + hx * c - hy * s, y: p.T.y + hx * s + hy * c };
}

export function gigiHeadPos(o) {
  const p = pose(o), f = o.facing === -1 ? -1 : 1, sc = o.scale ?? 1;
  const m = headToLocal(p, 150, -12);
  return { x: (o.x || 0) + m.x * f * sc, y: (o.y || 0) + m.y * sc };
}

// ---------- parts ----------
function drawHalo(ctx, p, sing, t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const flick = 0.92 + 0.08 * Math.sin(t * 2.3) * Math.sin(t * 3.1 + 1);
  glow(ctx, 0, -200, 520, 'rgba(255,170,70,0.20)', flick);
  const hc = headToLocal(p, 20, -60);
  glow(ctx, (p.B.x + hc.x) / 2, (p.B.y + hc.y) / 2, 380, 'rgba(255,180,90,0.16)', flick);
  glow(ctx, hc.x, hc.y, 260 + sing * 60, 'rgba(255,190,110,0.18)', flick);
  // light pool on the floor
  ctx.save(); ctx.scale(1, 0.18);
  glow(ctx, 30, 0, 560, 'rgba(255,170,80,0.45)', flick);
  ctx.restore();
  ctx.restore();
}

function bodyPath(ctx, breathe) {
  const sw = 1 + breathe * 0.012;
  ctx.beginPath();
  ctx.moveTo(-BODY_HW0 * sw, 0);
  for (let i = 1; i <= 24; i++) { const y = (BODY_TOP * i) / 24; ctx.lineTo(-bodyHW(y) * sw, y); }
  ctx.quadraticCurveTo(0, BODY_TOP - 26, bodyHW(BODY_TOP) * sw, BODY_TOP);
  for (let i = 23; i >= 0; i--) { const y = (BODY_TOP * i) / 24; ctx.lineTo(bodyHW(y) * sw, y); }
  ctx.ellipse(0, 0, BODY_HW0 * sw, 26, 0, 0, Math.PI, false);
  ctx.closePath();
}

function silkFill(ctx, cx, cy, r, glowK) {
  const g = ctx.createRadialGradient(cx, cy, r * 0.05, cx, cy, r);
  g.addColorStop(0, SILK_CORE); g.addColorStop(0.45 - glowK * 0.08, SILK_MID); g.addColorStop(1, SILK_EDGE);
  return g;
}

function drawBody(ctx, p, t, glowK) {
  ctx.save();
  // rim (stroke under fill = soft outline)
  bodyPath(ctx, p.breathe);
  ctx.lineWidth = 7; ctx.strokeStyle = SILK_RIM; ctx.stroke();
  ctx.fillStyle = silkFill(ctx, 10, -150, 330, glowK); ctx.fill();
  ctx.clip();
  // patches
  ctx.beginPath();
  for (const q of BODY_PATCHES) blobPath(ctx, q.x, q.y, q.r, q.seed, q.rot);
  ctx.fillStyle = PATCH; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = PATCH_EDGE; ctx.stroke();
  // front legs folded inside the lantern
  for (const lx of [-78, 92]) {
    ctx.beginPath();
    ctx.moveTo(lx - 34, -190); ctx.quadraticCurveTo(lx - 40, -60, lx - 30, -10);
    ctx.lineTo(lx + 30, -10); ctx.quadraticCurveTo(lx + 40, -60, lx + 34, -190);
    ctx.strokeStyle = 'rgba(150,70,20,0.45)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = 'rgba(255,240,200,0.10)'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(lx, -8, 34, 12, 0, 0, TAU); ctx.fillStyle = 'rgba(70,32,10,0.85)'; ctx.fill();
  }
  // cane frame: hoops and ribs
  ctx.lineCap = 'round';
  for (const hy of [-40, -120, -200, -275]) {
    const hw = bodyHW(hy) * (1 + p.breathe * 0.012);
    ctx.beginPath(); ctx.ellipse(0, hy, hw, 16 + hw * 0.05, 0, 0.05, Math.PI - 0.05);
    ctx.strokeStyle = CANE; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, hy - 2, hw, 16 + hw * 0.05, 0, 0.25, Math.PI - 0.25);
    ctx.strokeStyle = CANE_HI; ctx.lineWidth = 1.5; ctx.stroke();
  }
  for (const k of [-0.7, -0.25, 0.2, 0.62]) {
    ctx.beginPath(); ctx.moveTo(k * BODY_HW0, 18);
    ctx.quadraticCurveTo(k * BODY_HW0 * 0.8, -200, k * BODY_HW1 * 0.9, BODY_TOP + 6);
    ctx.strokeStyle = CANE; ctx.lineWidth = 3; ctx.stroke();
  }
  // inner lamp: hot core
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, 0, -170, 200, 'rgba(255,220,150,0.35)', 0.8 + glowK * 0.4 + 0.08 * Math.sin(t * 2.1));
  ctx.restore();
  // hem shadow line
  ctx.beginPath(); ctx.ellipse(0, 0, BODY_HW0, 26, 0, 0, Math.PI); ctx.strokeStyle = 'rgba(110,50,15,0.6)';
  ctx.lineWidth = 3; ctx.stroke();
}

function neckOutline(ctx, p) {
  const N = 28;
  ctx.beginPath();
  for (let i = 0; i <= N; i++) { const q = neckPt(p, i / N, -1); i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); }
  for (let i = N; i >= 0; i--) { const q = neckPt(p, i / N, 1); ctx.lineTo(q.x, q.y); }
  ctx.closePath();
}

function drawMane(ctx, p, t) {
  // auburn silk hair down the back of the neck, wavy edge, gently stirring
  const N = 26;
  ctx.beginPath();
  for (let i = 0; i <= N; i++) { const s = 0.12 + (i / N) * 0.9; const q = neckPt(p, Math.min(s, 1), 0.82); i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); }
  for (let i = N; i >= 0; i--) {
    const s = Math.min(0.12 + (i / N) * 0.9, 1);
    const wave = 1.32 + 0.22 * Math.sin(i * 1.4 + t * 1.6) * Math.sin(i * 0.5 + 1) + (i / N) * 0.15;
    const q = neckPt(p, s, wave); ctx.lineTo(q.x, q.y);
  }
  ctx.closePath();
  const m = neckPt(p, 0.6, 1.2);
  const g = ctx.createLinearGradient(p.B.x, p.B.y, p.T.x, p.T.y);
  g.addColorStop(0, HAIR_D); g.addColorStop(1, HAIR_L);
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(60,20,8,0.5)'; ctx.stroke();
  // strands
  ctx.strokeStyle = 'rgba(255,170,110,0.35)'; ctx.lineWidth = 1.5;
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const s = Math.min(0.15 + (i / N) * 0.85, 1);
      const q = neckPt(p, s, 1.0 + k * 0.12 + 0.05 * Math.sin(i + t * 1.6 + k));
      i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y);
    }
    ctx.stroke();
  }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  glow(ctx, m.x, m.y, 90, 'rgba(255,120,60,0.12)');
  ctx.restore();
}

function drawNeck(ctx, p, t, glowK) {
  ctx.save();
  neckOutline(ctx, p);
  ctx.lineWidth = 7; ctx.strokeStyle = SILK_RIM; ctx.lineJoin = 'round'; ctx.stroke();
  const mid = bez(p, 0.5);
  ctx.fillStyle = silkFill(ctx, mid.x, mid.y, 300, glowK); ctx.fill();
  ctx.clip();
  // luminous core down the middle
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= 20; i++) { const q = neckPt(p, i / 20, -0.15); i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); }
  ctx.strokeStyle = `rgba(255,235,190,${0.16 + glowK * 0.1})`; ctx.lineWidth = 46; ctx.stroke();
  ctx.lineWidth = 18; ctx.stroke();
  ctx.restore();
  // patches (follow the neck as it bends)
  ctx.beginPath();
  for (const q of NECK_PATCHES) {
    const c = neckPt(p, q.s, q.u);
    blobPath(ctx, c.x, c.y, q.r * neckW(q.s), q.seed, q.rot + p.a);
  }
  ctx.fillStyle = PATCH; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = PATCH_EDGE; ctx.stroke();
  // cane rings + two long battens
  ctx.lineCap = 'round';
  for (let s = 0.08; s < 0.95; s += 0.14) {
    const a = neckPt(p, s, -1.05), b = neckPt(p, s, 1.05), c = neckPt(p, s + 0.03, 0);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(c.x, c.y, b.x, b.y);
    ctx.strokeStyle = CANE; ctx.lineWidth = 3.5; ctx.stroke();
  }
  for (const u of [-0.55, 0.6]) {
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) { const q = neckPt(p, i / 20, u); i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); }
    ctx.strokeStyle = 'rgba(120,66,24,0.28)'; ctx.lineWidth = 2.5; ctx.stroke();
  }
  ctx.restore();
}

function drawChakras(ctx, p, t, sing) {
  // seven lights down the front of the neck: violet nearest the head, red at the base
  ctx.save();
  for (let i = 0; i < 7; i++) {
    const s = lerp(0.86, 0.12, i / 6);
    const c = neckPt(p, s, -0.42);
    const wave = 0.5 + 0.5 * Math.sin(t * 3.2 - i * 0.9);      // a shimmer that runs down her neck
    const pulse = 0.75 + 0.25 * Math.sin(t * 1.4 + i * 0.6) + sing * (0.35 + 0.5 * wave);
    const r = 11 + 2 * pulse;
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, c.x, c.y, r * (3.2 + sing * 1.6), rgba(CHAKRA[i], 0.55), clamp(pulse, 0, 1.4) * 0.8);
    ctx.globalCompositeOperation = 'source-over';
    ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, TAU);
    const g = ctx.createRadialGradient(c.x - r * 0.3, c.y - r * 0.3, 1, c.x, c.y, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, CHAKRA[i]); g.addColorStop(1, rgba(CHAKRA[i], 0.85));
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(90,40,10,0.55)'; ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, c.x, c.y, r * 0.9, 'rgba(255,255,255,0.6)', 0.5 + 0.3 * pulse);
  }
  ctx.restore();
}

// Head, in head-local coords: the neck joins at (0,0); she faces +x.
const CRANIUM = { x: 8, y: -62, rx: 84, ry: 76 };
const MUZZLE = { x: 108, y: -20, rx: 72, ry: 44, rot: 0.32 };

function headShapes(ctx) {
  ctx.beginPath();
  ctx.ellipse(CRANIUM.x, CRANIUM.y, CRANIUM.rx, CRANIUM.ry, -0.1, 0, TAU);
  ctx.moveTo(MUZZLE.x + MUZZLE.rx, MUZZLE.y);
  ctx.ellipse(MUZZLE.x, MUZZLE.y, MUZZLE.rx, MUZZLE.ry, MUZZLE.rot, 0, TAU);
  // a jaw bridge so the two read as one head
  // drawn clockwise like the ellipses, so the union has no holes
  ctx.moveTo(-40, -10); ctx.lineTo(10, -60); ctx.lineTo(150, -40); ctx.lineTo(130, 26); ctx.quadraticCurveTo(40, 40, -40, -10); ctx.closePath();
}

function ear(ctx, x, y, ang, len, flap, back) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang + flap);
  ctx.beginPath(); ctx.moveTo(0, -18); ctx.quadraticCurveTo(len * 0.55, -34, len, 0); ctx.quadraticCurveTo(len * 0.55, 30, 0, 18);
  ctx.closePath();
  ctx.lineWidth = 5; ctx.strokeStyle = SILK_RIM; ctx.stroke();
  const g = ctx.createLinearGradient(0, 0, len, 0);
  g.addColorStop(0, back ? '#e7a65a' : SILK_MID); g.addColorStop(1, back ? '#f3c98f' : SILK_CORE);
  ctx.fillStyle = g; ctx.fill();
  // inner ear + cane spine
  ctx.beginPath(); ctx.moveTo(8, -6); ctx.quadraticCurveTo(len * 0.55, -16, len * 0.86, 0); ctx.quadraticCurveTo(len * 0.55, 14, 8, 6);
  ctx.fillStyle = 'rgba(255,170,140,0.45)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len * 0.95, 0); ctx.strokeStyle = CANE; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.restore();
}

function ossicone(ctx, x, y, ang, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(-11, 6); ctx.lineTo(-8, -48); ctx.lineTo(8, -48); ctx.lineTo(11, 6); ctx.closePath();
  ctx.fillStyle = '#f0b768'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = SILK_RIM; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -56, 17, 15, 0, 0, TAU);
  ctx.fillStyle = '#5a2a12'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(-4, -60, 7, 5, -0.4, 0, TAU); ctx.fillStyle = 'rgba(255,190,130,0.35)'; ctx.fill();
  ctx.restore();
}

function eye(ctx, x, y, r, look, blink, far) {
  // white, iris, pupil, catchlight; lids close on blink
  ctx.save();
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.86, 0, 0, TAU);
  ctx.fillStyle = '#fffaf0'; ctx.fill();
  ctx.clip();
  const ix = x + look * r * 0.32, iy = y + r * 0.05;
  const g = ctx.createRadialGradient(ix, iy, 1, ix, iy, r * 0.62);
  g.addColorStop(0, '#c0782f'); g.addColorStop(0.7, '#7a3d14'); g.addColorStop(1, '#3d1d08');
  ctx.beginPath(); ctx.arc(ix, iy, r * 0.62, 0, TAU); ctx.fillStyle = g; ctx.fill();
  ctx.beginPath(); ctx.arc(ix, iy, r * 0.3, 0, TAU); ctx.fillStyle = '#1b0c04'; ctx.fill();
  ctx.beginPath(); ctx.arc(ix - r * 0.2, iy - r * 0.24, r * 0.16, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.beginPath(); ctx.arc(ix + r * 0.18, iy + r * 0.16, r * 0.07, 0, TAU); ctx.fill();
  // upper lid (blink) in silk colour
  const lid = lerp(-r * 1.05, r * 0.95, blink);
  ctx.beginPath(); ctx.rect(x - r - 2, y - r - 2, 2 * r + 4, lid + r + 2);
  ctx.fillStyle = far ? '#efb465' : '#f6c47a'; ctx.fill();
  ctx.restore();
  // lash line
  ctx.save();
  ctx.beginPath();
  const ly = y + lerp(-r * 0.86, r * 0.82, blink);
  ctx.moveTo(x - r * 1.02, y - r * 0.1 + (ly - y) * 0.3);
  ctx.quadraticCurveTo(x, ly - r * 0.25 * (1 - blink), x + r * 1.02, y - r * 0.1 + (ly - y) * 0.3);
  ctx.lineWidth = 4; ctx.strokeStyle = '#3a1808'; ctx.lineCap = 'round'; ctx.stroke();
  // three soft lashes at the outer corner
  for (let k = 0; k < 3; k++) {
    const ax = x + r * (0.55 + k * 0.2), ay = y - r * 0.62 * (1 - blink) - r * 0.05 + k * r * 0.12 * (1 - blink);
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + r * 0.24, ay - r * 0.22 * (1 - blink * 0.6));
    ctx.lineWidth = 2.5; ctx.stroke();
  }
  ctx.restore();
}

function drawHead(ctx, p, t, sing, lookLocal, glowK) {
  ctx.save();
  ctx.translate(p.T.x, p.T.y); ctx.rotate(p.headA); ctx.scale(HEAD_S, HEAD_S);
  const flapA = Math.sin(t * 0.9) * 0.06 + Math.max(0, Math.sin(t * 0.31) - 0.92) * 2.2; // the odd ear flick
  const flapB = Math.sin(t * 0.9 + 0.7) * 0.05;

  // back ear, ossicones (behind the cranium)
  ear(ctx, -48, -112, -2.6, 92, -flapB, true);
  ossicone(ctx, -24, -128, -0.32, t);
  ossicone(ctx, 26, -132, 0.12, t);

  // head silhouette: stroke under fill gives one outline round the union
  headShapes(ctx); ctx.lineWidth = 7; ctx.strokeStyle = SILK_RIM; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.fillStyle = silkFill(ctx, 40, -60, 190, glowK); ctx.fill();
  ctx.save(); headShapes(ctx); ctx.clip();
  // muzzle a touch paler, cheek warm
  ctx.beginPath(); ctx.ellipse(MUZZLE.x + 14, MUZZLE.y + 4, MUZZLE.rx * 0.8, MUZZLE.ry * 0.85, MUZZLE.rot, 0, TAU);
  ctx.fillStyle = 'rgba(255,244,220,0.55)'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(40, -8, 26, 16, 0.2, 0, TAU); ctx.fillStyle = 'rgba(255,140,110,0.22)'; ctx.fill();
  ctx.beginPath();
  for (const q of HEAD_PATCHES) blobPath(ctx, q.x, q.y, q.r, q.seed, q.rot);
  ctx.fillStyle = PATCH; ctx.fill();
  // cane lines across the head
  ctx.lineCap = 'round'; ctx.strokeStyle = CANE; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-70, -110); ctx.quadraticCurveTo(10, -150, 90, -100); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-80, -20); ctx.quadraticCurveTo(-40, 30, 40, 30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(60, -78); ctx.quadraticCurveTo(140, -70, 178, -34); ctx.strokeStyle = 'rgba(120,66,24,0.3)'; ctx.stroke();
  ctx.restore();

  // nostrils and the gentle smile (fixed: her mouth never moves)
  ctx.fillStyle = '#6b2e10';
  ctx.beginPath(); ctx.ellipse(162, -32, 7, 4.5, 0.6, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(140, -44, 5, 3.5, 0.6, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(108, 4); ctx.quadraticCurveTo(140, 22, 168, 0);
  ctx.lineWidth = 4; ctx.strokeStyle = '#7a3410'; ctx.lineCap = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(104, 0); ctx.quadraticCurveTo(103, 6, 108, 9); ctx.lineWidth = 3; ctx.stroke();

  // eyes (blink: deterministic, every few seconds)
  const bt = (t + 0.4) % 4.7, bt2 = (t + 2.3) % 11.3;
  const blink = Math.max(bt < 0.16 ? Math.sin((bt / 0.16) * Math.PI) : 0, bt2 < 0.14 ? Math.sin((bt2 / 0.14) * Math.PI) : 0);
  const look = clamp(lookLocal, -1, 1);
  eye(ctx, -6, -70, 19, look, blink, true);
  eye(ctx, 66, -64, 24, look, blink, false);
  // brows (lift a little when she sings)
  ctx.strokeStyle = '#6a2c10'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  const lift = sing * 6 + Math.sin(t * 0.7) * 1.5;
  ctx.beginPath(); ctx.moveTo(-26, -102 - lift); ctx.quadraticCurveTo(-6, -112 - lift, 12, -104 - lift); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(44, -104 - lift); ctx.quadraticCurveTo(70, -116 - lift, 94, -100 - lift); ctx.stroke();
  // round glasses: thin gold wire, a glint that travels
  ctx.lineWidth = 3.5; ctx.strokeStyle = '#4a2a10';
  ctx.beginPath(); ctx.arc(-6, -70, 30, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(66, -64, 36, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(23, -76); ctx.quadraticCurveTo(28, -84, 31, -74); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-36, -74); ctx.lineTo(-74, -86); ctx.stroke();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = 'rgba(200,230,255,0.10)';
  ctx.beginPath(); ctx.arc(-6, -70, 28, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(66, -64, 34, 0, TAU); ctx.fill();
  const gl = (t * 0.25) % 1.6;
  if (gl < 1) {
    ctx.strokeStyle = `rgba(255,255,255,${0.55 * Math.sin(gl * Math.PI)})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(66, -64, 29, -2.4 + gl * 0.6, -1.7 + gl * 0.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(-6, -70, 23, -2.4 + gl * 0.6, -1.9 + gl * 0.6); ctx.stroke();
  }
  ctx.restore();

  // front ear and the auburn forelock
  ear(ctx, 58, -114, -0.75, 98, flapA, false);
  ctx.beginPath();
  ctx.moveTo(-70, -96);
  ctx.bezierCurveTo(-60, -170, 40, -168, 70, -128 + Math.sin(t * 1.3) * 2);
  ctx.bezierCurveTo(30, -146, -10, -140, -30, -118);
  ctx.bezierCurveTo(-46, -104, -56, -88, -70, -96);
  const hg = ctx.createLinearGradient(-70, -160, 70, -110); hg.addColorStop(0, HAIR_D); hg.addColorStop(1, HAIR_L);
  ctx.fillStyle = hg; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(60,20,8,0.55)'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-50, -122); ctx.bezierCurveTo(-30, -150, 20, -152, 54, -132);
  ctx.strokeStyle = 'rgba(255,180,120,0.45)'; ctx.lineWidth = 2; ctx.stroke();

  // forehead gem: glows and pulses with her voice
  const gx = 30, gy = -128;
  const pulse = sing * (0.75 + 0.25 * Math.sin(t * 9)) ;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  glow(ctx, gx, gy, 22 + pulse * 130, 'rgba(200,140,255,0.9)', 0.25 + pulse * 0.75);
  glow(ctx, gx, gy, 14 + pulse * 40, 'rgba(255,240,255,0.9)', 0.3 + pulse * 0.7);
  if (pulse > 0.05) { // soft rays
    ctx.translate(gx, gy); ctx.rotate(t * 0.4);
    for (let i = 0; i < 6; i++) {
      ctx.rotate(TAU / 6);
      const g = ctx.createLinearGradient(0, 0, 0, -70 - pulse * 90);
      g.addColorStop(0, `rgba(220,170,255,${0.35 * pulse})`); g.addColorStop(1, 'rgba(220,170,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(0, -70 - pulse * 90); ctx.lineTo(5, 0); ctx.fill();
    }
  }
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(gx, gy - 12); ctx.lineTo(gx + 9, gy); ctx.lineTo(gx, gy + 12); ctx.lineTo(gx - 9, gy); ctx.closePath();
  const gg = ctx.createLinearGradient(gx - 9, gy - 12, gx + 9, gy + 12);
  gg.addColorStop(0, '#f4e2ff'); gg.addColorStop(0.5, '#a65cff'); gg.addColorStop(1, '#5b2ab8');
  ctx.fillStyle = gg; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#d9a44a'; ctx.stroke();

  // inner lantern light through the head
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  glow(ctx, 30, -50, 140, 'rgba(255,215,150,0.18)', 0.9 + glowK * 0.3);
  ctx.restore();
  ctx.restore();
}

// ---------- puppeteers ----------
function puppeteer(ctx, fx, fy, target, t, ph, h, rimSide) {
  // rod from near the floor up to the target
  const lean = clamp((target.x - fx) / 900, -0.18, 0.18);
  const sway = Math.sin(t * 0.9 + ph) * 0.03;
  const hipY = fy - h * 0.46, shY = fy - h * 0.8, headY = fy - h * 0.9;
  const hipX = fx + lean * h * 0.1, shX = fx + (lean + sway) * h * 0.45, headX = shX + (lean + sway) * h * 0.15;
  const r0 = { x: fx + Math.sign(target.x - fx || 1) * h * 0.12, y: fy - h * 0.25 };
  const dx = target.x - r0.x, dy = target.y - r0.y;
  const atY = (yy) => { const k = clamp((yy - r0.y) / (dy || -1), 0, 1); return { x: r0.x + dx * k, y: r0.y + dy * k }; };
  const hand1 = atY(fy - h * 0.5), hand2 = atY(fy - h * 0.92);

  // rod
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(r0.x, r0.y); ctx.lineTo(target.x, target.y);
  ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 6; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,190,110,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.beginPath(); ctx.arc(target.x, target.y, 6, 0, TAU); ctx.fillStyle = '#3a2a1a'; ctx.fill();

  ctx.fillStyle = '#0b0910'; ctx.strokeStyle = '#0b0910';
  // legs (a slow weight shift)
  const step = Math.sin(t * 0.9 + ph) * h * 0.02;
  ctx.lineWidth = h * 0.085;
  ctx.beginPath(); ctx.moveTo(hipX - h * 0.04, hipY); ctx.lineTo(fx - h * 0.1 + step, fy - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hipX + h * 0.04, hipY); ctx.lineTo(fx + h * 0.1 - step, fy - 4); ctx.stroke();
  // torso
  ctx.beginPath();
  ctx.moveTo(hipX - h * 0.09, hipY + 4); ctx.lineTo(shX - h * 0.11, shY); ctx.quadraticCurveTo(shX, shY - h * 0.04, shX + h * 0.11, shY);
  ctx.lineTo(hipX + h * 0.09, hipY + 4); ctx.closePath(); ctx.fill();
  // head + hood
  ctx.beginPath(); ctx.arc(headX, headY, h * 0.075, 0, TAU); ctx.fill();
  // arms to the rod
  ctx.lineWidth = h * 0.05;
  for (const [hand, sx] of [[hand1, shX - h * 0.08], [hand2, shX + h * 0.08]]) {
    const ex = (sx + hand.x) / 2 - h * 0.05, ey = (shY + hand.y) / 2 + h * 0.06;
    ctx.beginPath(); ctx.moveTo(sx, shY + 4); ctx.quadraticCurveTo(ex, ey, hand.x, hand.y); ctx.stroke();
    ctx.beginPath(); ctx.arc(hand.x, hand.y, h * 0.03, 0, TAU); ctx.fill();
  }
  // amber rim light from Gigi
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'rgba(255,170,80,0.35)'; ctx.lineWidth = 2;
  const rx = rimSide * h * 0.1;
  ctx.beginPath(); ctx.moveTo(hipX + rx * 0.9, hipY); ctx.lineTo(shX + rx * 1.1, shY); ctx.stroke();
  ctx.beginPath(); ctx.arc(headX, headY, h * 0.075, rimSide > 0 ? -1.2 : 1.9, rimSide > 0 ? 1.2 : 4.3); ctx.stroke();
  ctx.restore();
}

// ---------- main ----------
export function drawGigi(ctx, o = {}) {
  const { x = 0, y = 0, scale = 1, t = 0, sing = 0, lookX = 0 } = o;
  const f = o.facing === -1 ? -1 : 1;
  const p = pose(o);
  const s = clamp(sing, 0, 1);
  const glowK = 0.15 + 0.08 * Math.sin(t * 1.9) + s * 0.5;

  ctx.save();
  ctx.translate(x, y); ctx.scale(scale * f, scale);
  ctx.lineJoin = 'round';

  drawHalo(ctx, p, s, t);
  drawBody(ctx, p, t, glowK);
  drawMane(ctx, p, t);
  drawNeck(ctx, p, t, glowK);
  drawChakras(ctx, p, t, s);
  drawHead(ctx, p, t, s, lookX * f, glowK);

  // three puppeteers in black: head rod (on her facing side), neck rod (behind), body rod (in front)
  const H = 210;
  const headRod = headToLocal(p, 40, 18);
  const neckRod = neckPt(p, 0.45, 0.9);
  puppeteer(ctx, 330 + p.e * 120, 4, headRod, t, 0, H, -1);
  puppeteer(ctx, -340, 0, neckRod, t, 2.1, H, 1);
  puppeteer(ctx, -40, 46, { x: 70, y: -250 }, t, 4.2, H * 0.95, 1);

  ctx.restore();
}
