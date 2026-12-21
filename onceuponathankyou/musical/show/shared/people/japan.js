// japan.js: the Kyoto family, in SUMI-E INK WASH with UKIYO-E outlines: translucent washes that bleed and
// pool at their edges, tapered brush-stroke ink lines (thick in the middle, thin at the ends), muted
// gamboge, indigo, vermilion and ink on paper, with kintsugi gold as the one bright metal.
// drawPerson(ctx, who, {x, y, scale, t, talk, pose, facing}) draws with the feet at (x, y).
import { rig, layout, blinkAmt, hash, lerpP, alongLeg, noise1, mouthOpen, begin } from './pose.js';

export const palette = {
  paper: '#eee5d1', paperDeep: '#e2d6bc', ink: '#1f1d1b', inkSoft: '#4a4642', wash: '#8e8a85', indigo: '#2f4a6d',
  indigoPale: '#7f95ad', vermilion: '#d2452f', gamboge: '#e9b93a', gambogePale: '#f3d684', ochre: '#c9a46a',
  plum: '#8c6b85', moss: '#6f7d4f', gold: '#c9a13b', skin: '#f5e6d3', skinShade: '#e9cdb4', blush: '#e79a8a',
};

export const people = {
  fumiko: { name: 'Obaachan Fumiko', age: 81, kid: false, H: 356, role: 'grandmother, mends with gold' },
  hana:   { name: 'Hana', age: 8, kid: true, H: 256, role: 'a pianist in her recital dress' },
};

const P = palette;
const SPECS = {
  fumiko: { head: 0.112, leg: 0.4, shW: 0.23, hipW: 0.12, arm: 0.3, neck: 0.015 },
  hana:   { head: 0.14, leg: 0.4, shW: 0.21, hipW: 0.11, arm: 0.3, neck: 0.022 },
};

// ---------- brush + wash ----------
// Points along a quadratic-midpoint spline through pts (closed or open), for filling and for brushing.
function spline(pts, closed = true, steps = 6) {
  const out = [], n = pts.length, m = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  if (!closed) {
    out.push(pts[0]);
    for (let i = 1; i < n - 1; i++) {
      const a = i === 1 ? pts[0] : m(pts[i - 1], pts[i]), c = i === n - 2 ? pts[n - 1] : m(pts[i], pts[i + 1]);
      for (let s = 1; s <= steps; s++) { const u = s / steps; out.push({ x: (1 - u) ** 2 * a.x + 2 * u * (1 - u) * pts[i].x + u * u * c.x, y: (1 - u) ** 2 * a.y + 2 * u * (1 - u) * pts[i].y + u * u * c.y }); }
    }
    if (n === 2) out.push(pts[1]);
    return out;
  }
  for (let i = 0; i < n; i++) {
    const a = m(pts[(i - 1 + n) % n], pts[i]), c = m(pts[i], pts[(i + 1) % n]);
    for (let s = 0; s < steps; s++) { const u = s / steps; out.push({ x: (1 - u) ** 2 * a.x + 2 * u * (1 - u) * pts[i].x + u * u * c.x, y: (1 - u) ** 2 * a.y + 2 * u * (1 - u) * pts[i].y + u * u * c.y }); }
  }
  return out;
}
// Straight-sided shape, resampled so a brush can follow it (cut cloth, not a balloon).
function densify(pts, k = 6) { const out = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; for (let s = 0; s < k; s++) out.push(lerpP(a, b, s / k)); } return out; }
const ellPts = (x, y, rx, ry, n = 28, a0 = 0, a1 = Math.PI * 2) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / (a1 - a0 >= Math.PI * 2 - 1e-6 ? n : n - 1); return { x: x + Math.cos(a) * rx, y: y + Math.sin(a) * ry }; });
const pathOf = (ctx, pts) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); };

// A watercolour wash: two slightly offset translucent layers + a darker pooled edge.
function wash(ctx, pts, color, seed = 0, alpha = 0.85) {
  ctx.save();
  ctx.globalAlpha = alpha * 0.75; ctx.fillStyle = color;
  pathOf(ctx, pts); ctx.fill();
  ctx.globalAlpha = alpha * 0.6;
  ctx.translate(noise1(seed, 3) * 1.6, noise1(seed, 7) * 1.6);
  pathOf(ctx, pts); ctx.fill();
  ctx.globalAlpha = alpha * 0.35; ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore();
}
// A tapered ink stroke along an open polyline (thick in the middle, dry and thin at the ends).
function brush(ctx, pts, w, seed = 0, color = P.ink, alpha = 0.92) {
  const n = pts.length; if (n < 2) return;
  const L = [], Rr = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let tx = b.x - a.x, ty = b.y - a.y; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const u = i / (n - 1), ww = w * (0.18 + 0.82 * Math.sin(Math.PI * Math.min(1, u * 1.08))) * (1 + 0.22 * noise1(i * 0.7, seed)) / 2;
    L.push({ x: pts[i].x - ty * ww, y: pts[i].y + tx * ww }); Rr.push({ x: pts[i].x + ty * ww, y: pts[i].y - tx * ww });
  }
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color;
  ctx.beginPath(); L.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); for (let i = n - 1; i >= 0; i--) ctx.lineTo(Rr[i].x, Rr[i].y); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// Outline of a closed shape as 2-3 separate brush strokes with small gaps (the ukiyo-e line).
function inkOutline(ctx, pts, w, seed = 0, gaps = 3) {
  const n = pts.length, seg = Math.floor(n / gaps);
  for (let g = 0; g < gaps; g++) {
    const s0 = g * seg + 1, s1 = Math.min(n, (g + 1) * seg + (g === gaps - 1 ? 1 : 0));
    const run = []; for (let i = s0; i <= s1; i++) run.push(pts[i % n]);
    brush(ctx, run, w, seed + g * 3.1);
  }
}
// Limb: a wash tube with brush lines down both sides.
function limb(ctx, chain, w0, w1, color, seed, line = 2.6) {
  const pts = spline(chain, false, 5), n = pts.length, Ls = [], Rs = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let tx = b.x - a.x, ty = b.y - a.y; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const ww = (w0 + (w1 - w0) * i / (n - 1)) / 2;
    Ls.push({ x: pts[i].x - ty * ww, y: pts[i].y + tx * ww }); Rs.push({ x: pts[i].x + ty * ww, y: pts[i].y - tx * ww });
  }
  const e = pts[n - 1], d = Math.atan2(e.y - pts[n - 2].y, e.x - pts[n - 2].x);
  const cap = ellPts(e.x, e.y, w1 / 2, w1 / 2, 8, d - Math.PI / 2, d + Math.PI / 2);
  const s = pts[0], ds = Math.atan2(pts[1].y - s.y, pts[1].x - s.x);
  const cap0 = ellPts(s.x, s.y, w0 / 2, w0 / 2, 8, ds + Math.PI / 2, ds + Math.PI * 1.5);
  wash(ctx, [...Ls, ...cap, ...Rs.reverse(), ...cap0], color, seed);
  if (line) { brush(ctx, Ls, line, seed + 1); brush(ctx, [...Rs].reverse(), line, seed + 2); }
}

const LOOKS = {
  fumiko: { skin: P.skin, hair: '#a7a29b', top: P.ochre, under: P.plum, skirt: P.indigo, skirtLen: 0.85, legs: P.skinShade, shoes: P.inkSoft },
  hana:   { skin: P.skin, hair: P.ink, top: P.gamboge, skirt: P.gamboge, skirtLen: 0.5, legs: '#f7f2e6', shoes: P.ink, collar: '#fbf8f0', sash: P.vermilion },
};

function drawHuman(ctx, who, t, talk, pose) {
  const L = LOOKS[who], meta = people[who], seed = hash(who + 'jp') * 50;
  const R = rig(pose, t, seed / 50, { kid: meta.kid });
  if (who === 'fumiko' && !R.sit && !R.kneel) { R.lean += 0.05; R.headTilt -= 0.03; R.faceY += 0.04; } // a small, gentle stoop
  const J = layout({ ...SPECS[who], H: meta.H }, R);
  const r = J.r, H = J.H;

  // an ink-wash ground shadow
  ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = P.ink; ctx.beginPath(); ctx.ellipse(J.hip.x, 2, H * 0.16, H * 0.018, 0, 0, 7); ctx.fill(); ctx.restore();

  // Hana's pigtails swing behind the head
  if (who === 'hana') {
    for (const s of [-1, 1]) {
      const sw = 0.12 * Math.sin(t * 2.4 + s * 0.8) + (R.pose === 'happy' ? 0.25 * Math.sin(t * 6.6) : 0);
      const b0 = { x: J.head.x + s * r * 0.95, y: J.head.y - r * 0.15 };
      const tail = [b0, { x: b0.x + s * r * 0.35 + sw * r * 0.4, y: b0.y + r * 0.55 }, { x: b0.x + s * r * 0.25 + sw * r * 0.9, y: b0.y + r * 1.15 }];
      limb(ctx, tail, r * 0.42, r * 0.12, P.ink, seed + s * 5, 0);
      ctx.save(); ctx.translate(b0.x, b0.y); ctx.fillStyle = P.gamboge; ctx.globalAlpha = 0.95;
      for (const a of [-0.6, 0.6]) { ctx.beginPath(); ctx.ellipse(Math.cos(a + (s < 0 ? Math.PI : 0)) * r * 0.2, Math.sin(a) * r * 0.2, r * 0.2, r * 0.11, a, 0, 7); ctx.fill(); }
      ctx.restore();
    }
  }

  // legs + shoes
  const legW = H * (meta.kid ? 0.065 : 0.058);
  for (const [h, k, f] of [[J.hipL, J.kneeL, J.footL], [J.hipR, J.kneeR, J.footR]]) {
    limb(ctx, [h, k, f], legW, legW * 0.8, L.legs, seed + h.x, 2);
    const sh = ellPts(f.x + H * 0.018, f.y - H * 0.012, H * 0.04, H * 0.019, 16);
    wash(ctx, sh, L.shoes, seed + 9, 0.95);
  }
  // skirt / dress
  const pl = alongLeg(J.hipL, J.kneeL, J.footL, L.skirtLen), pr = alongLeg(J.hipR, J.kneeR, J.footR, L.skirtLen);
  const flare = who === 'hana' ? H * (0.07 + 0.012 * Math.sin(t * 2.2 + seed)) : H * 0.05;
  const skirt = spline([{ x: J.hipL.x - H * 0.03, y: J.waist.y }, { x: J.hipR.x + H * 0.03, y: J.waist.y },
    { x: pr.x + flare, y: pr.y }, { x: (pl.x + pr.x) / 2, y: Math.max(pl.y, pr.y) + H * 0.01 }, { x: pl.x - flare, y: pl.y }], true, 6);
  wash(ctx, skirt, L.skirt, seed + 11);
  // dress folds: a few dry ink lines
  for (const k of [-0.5, 0.05, 0.55]) brush(ctx, [lerpP(J.waist, J.hip, 0.8 + k * 0.1), { x: (pl.x + pr.x) / 2 + k * flare * 1.5, y: Math.max(pl.y, pr.y) - H * 0.01 }].map((p, i) => i ? p : { x: p.x + k * H * 0.04, y: p.y }), 1.6, seed + 20 + k * 7, P.ink, 0.45);
  inkOutline(ctx, skirt, 2.6, seed + 30, 3);
  // torso
  const torso = spline([{ x: J.shL.x - H * 0.015, y: J.shL.y }, { x: J.shR.x + H * 0.015, y: J.shR.y },
    { x: J.hipR.x + H * 0.02, y: J.waist.y + H * 0.03 }, { x: J.hipL.x - H * 0.02, y: J.waist.y + H * 0.03 }], true, 5);
  if (who === 'fumiko') { // a plum blouse under an open ochre cardigan
    wash(ctx, torso, L.under, seed + 12);
    const cardL = densify([{ x: J.shL.x - H * 0.02, y: J.shL.y + H * 0.01 }, { x: J.shL.x + H * 0.01, y: J.shL.y - H * 0.008 }, { x: J.shC.x - r * 0.25, y: J.shC.y }, { x: J.hip.x - H * 0.012, y: J.hip.y + H * 0.07 }, { x: J.hipL.x - H * 0.05, y: J.hip.y + H * 0.06 }]);
    const cardR = densify([{ x: J.shC.x + r * 0.25, y: J.shC.y }, { x: J.shR.x - H * 0.01, y: J.shR.y - H * 0.008 }, { x: J.shR.x + H * 0.02, y: J.shR.y + H * 0.01 }, { x: J.hipR.x + H * 0.05, y: J.hip.y + H * 0.06 }, { x: J.hip.x + H * 0.012, y: J.hip.y + H * 0.07 }]);
    for (const c of [cardL, cardR]) { wash(ctx, c, L.top, seed + 13); inkOutline(ctx, c, 2.4, seed + 14, 2); }
    // kintsugi: one gold seam mended across the cardigan pocket
    ctx.save(); ctx.strokeStyle = P.gold; ctx.lineWidth = 2; ctx.globalAlpha = 0.9; ctx.beginPath();
    const pk = lerpP(J.waist, J.hipR, 0.5); ctx.moveTo(pk.x - r * 0.15, pk.y - r * 0.1); ctx.lineTo(pk.x + r * 0.05, pk.y + r * 0.08); ctx.lineTo(pk.x + r * 0.25, pk.y + r * 0.02); ctx.stroke(); ctx.restore();
  } else {
    wash(ctx, torso, L.top, seed + 12); inkOutline(ctx, torso, 2.4, seed + 15, 2);
    // a vermilion sash with a bow at the waist
    const sy = J.waist.y + H * 0.02;
    wash(ctx, spline([{ x: J.hipL.x - H * 0.035, y: sy - H * 0.018 }, { x: J.hipR.x + H * 0.035, y: sy - H * 0.018 }, { x: J.hipR.x + H * 0.035, y: sy + H * 0.012 }, { x: J.hipL.x - H * 0.035, y: sy + H * 0.012 }], true, 3), L.sash, seed + 16, 0.95);
    const bx = J.hip.x - H * 0.04;
    for (const s of [-1, 1]) wash(ctx, ellPts(bx + s * H * 0.022, sy - H * 0.002, H * 0.022, H * 0.014, 14), L.sash, seed + 17, 0.95);
  }
  // collar
  if (L.collar) for (const s of [-1, 1]) { const c = ellPts(J.shC.x + s * r * 0.3, J.shC.y + r * 0.12, r * 0.34, r * 0.22, 16); wash(ctx, c, L.collar, seed + 18, 1); brush(ctx, c.slice(2, 14), 1.8, seed + 19); }
  // neck
  wash(ctx, ellPts(J.neckTop.x, J.neckTop.y + 2, r * 0.3, r * 0.38, 14), L.skin, seed + 21, 1);
  drawHead(ctx, who, L, J, R, t, talk, seed);

  // arms: sleeves washed, hands pale with one ink line each
  const armW = H * (meta.kid ? 0.062 : 0.058);
  for (const [s, e, h] of [[J.shL, J.elL, J.handL], [J.shR, J.elR, J.handR]]) {
    if (who === 'hana') { // puffed short sleeve, bare arm
      limb(ctx, [s, e, h], armW * 0.9, armW * 0.75, L.skin, seed + s.x, 1.6);
      const pf = lerpP(s, e, 0.3); const pp = ellPts(pf.x, pf.y, armW * 0.95, armW * 0.8, 16); wash(ctx, pp, L.top, seed + 22, 0.95); inkOutline(ctx, pp, 2, seed + 23, 2);
    } else limb(ctx, [s, e, lerpP(e, h, 0.85)], armW * 1.2, armW * 1.0, L.top, seed + s.x, 2.2);
    const hp = ellPts(h.x, h.y, armW * 0.52, armW * 0.5, 14); wash(ctx, hp, L.skin, seed + 24, 1); brush(ctx, hp.slice(1, 9), 1.6, seed + 25, P.ink, 0.7);
  }
}

function drawHead(ctx, who, L, J, R, t, talk, seed) {
  const r = J.r, kid = people[who].kid;
  ctx.save(); ctx.translate(J.head.x, J.head.y); ctx.rotate(J.headAngle);
  const fx = R.faceX * r * 0.55, fy = R.faceY * r * 0.55;
  // face: pale wash, ink jaw line
  const face = ellPts(0, r * 0.04, r * 0.95, r * 1.02, 32);
  for (const s of [-1, 1]) wash(ctx, ellPts(s * r * 0.93 + fx * 0.3, r * 0.15, r * 0.16, r * 0.24, 12), L.skin, seed + 40 + s, 1);
  wash(ctx, face, L.skin, seed + 41, 1);
  brush(ctx, face.slice(2, 15), 2.2, seed + 42, P.ink, 0.75);
  // hair
  if (who === 'hana') { // glossy ink hair with a straight fringe
    const hair = spline([{ x: -r * 1.02, y: r * 0.15 }, { x: -r * 1.05, y: -r * 0.75 }, { x: -r * 0.3, y: -r * 1.2 }, { x: r * 0.55, y: -r * 1.12 }, { x: r * 1.05, y: -r * 0.7 },
      { x: r * 1.02, y: r * 0.15 }, { x: r * 0.82, y: -r * 0.35 }, { x: r * 0.6, y: -r * 0.42 }, { x: -r * 0.6, y: -r * 0.42 }, { x: -r * 0.82, y: -r * 0.35 }], true, 5);
    wash(ctx, hair, P.ink, seed + 43, 1);
    ctx.save(); ctx.globalAlpha = 0.22; ctx.strokeStyle = P.paper; ctx.lineWidth = r * 0.06; ctx.beginPath(); ctx.arc(-r * 0.1, -r * 0.2, r * 0.75, -2.5, -1.7); ctx.stroke(); ctx.restore();
  } else { // Obaachan: soft grey waves and a bun, washed in grey
    const hair = spline([{ x: -r * 1.05, y: r * 0.2 }, { x: -r * 1.12, y: -r * 0.6 }, { x: -r * 0.4, y: -r * 1.15 }, { x: r * 0.45, y: -r * 1.15 }, { x: r * 1.12, y: -r * 0.6 },
      { x: r * 1.05, y: r * 0.2 }, { x: r * 0.8, y: -r * 0.25 }, { x: r * 0.2, y: -r * 0.55 }, { x: -r * 0.5, y: -r * 0.45 }, { x: -r * 0.85, y: -r * 0.2 }], true, 5);
    const bun = ellPts(r * 0.05, -r * 1.2, r * 0.42, r * 0.32, 18);
    wash(ctx, bun, L.hair, seed + 44); inkOutline(ctx, bun, 1.8, seed + 45, 2);
    wash(ctx, hair, L.hair, seed + 46);
    for (const k of [-0.6, -0.1, 0.4]) brush(ctx, spline([{ x: k * r, y: -r * 1.0 }, { x: k * r + r * 0.3, y: -r * 0.8 }, { x: k * r + r * 0.25, y: -r * 0.45 }], false, 4), 1.6, seed + 47 + k, P.inkSoft, 0.6);
    brush(ctx, ellPts(0, -r * 0.1, r * 1.1, r * 1.08, 16, Math.PI * 1.08, Math.PI * 1.92), 2.4, seed + 48);
    // a vermilion hairpin
    ctx.save(); ctx.strokeStyle = P.vermilion; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-r * 0.35, -r * 1.35); ctx.lineTo(r * 0.5, -r * 1.05); ctx.stroke();
    ctx.fillStyle = P.vermilion; ctx.beginPath(); ctx.arc(-r * 0.37, -r * 1.36, r * 0.07, 0, 7); ctx.fill(); ctx.restore();
  }
  // eyes: kids get bright ink eyes, Obaachan kind crescents
  const eY = r * 0.14 + fy, eX = r * (kid ? 0.38 : 0.36);
  const bl = blinkAmt(t, seed / 50);
  for (const s of [-1, 1]) {
    const ex = s * eX + fx;
    if (R.eyesHappy || bl > 0.65) {
      brush(ctx, spline([{ x: ex - r * 0.15, y: eY + (R.eyesHappy ? r * 0.04 : 0) }, { x: ex, y: eY + (R.eyesHappy ? -r * 0.06 : r * 0.03) }, { x: ex + r * 0.15, y: eY + (R.eyesHappy ? r * 0.04 : 0) }], false, 4), r * 0.07, seed + 50 + s);
    } else if (kid) {
      const h = r * 0.15 * (1 - bl);
      ctx.fillStyle = P.ink; ctx.beginPath(); ctx.ellipse(ex + R.gazeX * r * 0.03, eY + R.gazeY * r * 0.03, r * 0.12, h, 0, 0, 7); ctx.fill();
      ctx.fillStyle = P.paper; ctx.beginPath(); ctx.arc(ex + R.gazeX * r * 0.03 + r * 0.04, eY - h * 0.35, r * 0.04, 0, 7); ctx.fill();
      brush(ctx, spline([{ x: ex - r * 0.17, y: eY - h * 0.6 }, { x: ex, y: eY - h * 1.15 }, { x: ex + r * 0.19, y: eY - h * 0.75 }], false, 4), r * 0.05, seed + 52 + s);
    } else {
      const h = r * 0.07 * (1 - bl);
      brush(ctx, spline([{ x: ex - r * 0.16, y: eY }, { x: ex, y: eY - r * 0.07 }, { x: ex + r * 0.16, y: eY }], false, 4), r * 0.06, seed + 54 + s);
      ctx.fillStyle = P.ink; ctx.beginPath(); ctx.ellipse(ex + R.gazeX * r * 0.03, eY + r * 0.01 + R.gazeY * r * 0.02, r * 0.06, h, 0, 0, 7); ctx.fill();
      brush(ctx, [{ x: ex + s * r * 0.12, y: eY + r * 0.06 }, { x: ex + s * r * 0.2, y: eY + r * 0.11 }], 1.3, seed + 56, P.inkSoft, 0.5); // a laugh line
    }
    // brows: a single light stroke
    const by = eY - r * (kid ? 0.32 : 0.24) - R.brows * r * 0.05, tilt = R.mood === 'sad' ? -s * 0.3 : -0.05 * s;
    brush(ctx, [{ x: ex - r * 0.15, y: by + Math.sin(tilt) * r * 0.15 }, { x: ex, y: by - r * 0.02 }, { x: ex + r * 0.15, y: by - Math.sin(tilt) * r * 0.15 }], r * 0.055, seed + 58 + s, who === 'fumiko' ? P.wash : P.ink, 0.85);
    ctx.save(); ctx.globalAlpha = kid ? 0.35 : 0.25; ctx.fillStyle = P.blush; ctx.beginPath(); ctx.ellipse(s * r * 0.58 + fx, r * 0.5 + fy, r * 0.16, r * 0.1, 0, 0, 7); ctx.fill(); ctx.restore();
  }
  // nose: one hooked hairline stroke
  brush(ctx, [{ x: fx * 1.2, y: r * 0.3 + fy }, { x: fx * 1.2 + r * 0.06, y: r * 0.4 + fy }, { x: fx * 1.2 - r * 0.02, y: r * 0.43 + fy }], r * 0.04, seed + 60, P.inkSoft, 0.6);
  // mouth: small vermilion lips; open only while talking
  const mY = r * 0.62 + fy, o = mouthOpen(talk);
  if (o > 0.02) {
    ctx.fillStyle = '#5a1e1a'; ctx.beginPath(); ctx.ellipse(fx, mY + r * 0.03, r * (0.13 + 0.03 * o), r * (0.04 + 0.17 * o), 0, 0, 7); ctx.fill();
    ctx.strokeStyle = P.vermilion; ctx.lineWidth = 2; ctx.stroke();
  } else {
    const c = R.mood === 'sad' ? -1 : (R.mood === 'happy' ? 1.4 : 0.8);
    brush(ctx, spline([{ x: fx - r * 0.15, y: mY }, { x: fx, y: mY + c * r * 0.09 }, { x: fx + r * 0.15, y: mY }], false, 4), r * 0.07, seed + 62, P.vermilion, 0.9);
  }
  ctx.restore();
}

export function drawPerson(ctx, who, { x = 0, y = 0, scale = 1, t = 0, talk = 0, pose = 'stand', facing = 1 } = {}) {
  if (!people[who]) return;
  begin(ctx, { x, y, scale, facing });
  try { drawHuman(ctx, who, t, talk, pose); } finally { ctx.restore(); }
}
