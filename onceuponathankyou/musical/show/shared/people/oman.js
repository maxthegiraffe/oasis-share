// oman.js: the Oman family (Misfat al Abriyeen: stone houses and the falaj), in ISLAMIC GEOMETRIC style:
// crisp faceted shapes with fine gold and silver outlines, eight-point stars and arabesque borders,
// indigo night, silver water, sand stone. drawPerson(ctx, who, {x, y, scale, t, talk, pose, facing}), feet at (x, y).
import { rig, layout, limbPath, blinkAmt, hash, lerpP, alongLeg, roundPoly, mouthOpen, begin } from './pose.js';

export const palette = {
  indigo: '#1d2350', indigoDeep: '#11163a', night: '#0c1030', silver: '#cfd8ea', silverDeep: '#8f9bb8',
  gold: '#d9b45a', goldDeep: '#a8842f', sand: '#d8b98a', stone: '#b89468', white: '#f6f3ec', whiteShade: '#dcd7cc',
  lilac: '#b79ad6', lilacDeep: '#8b6cb0', plum: '#6b3a6e', teal: '#2c8c8f', rose: '#c46a7a', skin: '#c08a5e', skinKid: '#c99467',
  ink: '#1a1430',
};

export const people = {
  salim:  { name: 'Jaddi Salim', age: 76, kid: false, H: 412, role: 'grandfather, white dishdasha, keeper of the falaj' },
  hamad:  { name: 'Hamad', age: 8, kid: true, H: 262, role: 'grandson, hunting for one bar of signal' },
  mariam: { name: 'Mariam', age: 7, kid: true, H: 246, role: 'granddaughter, up from Muscat, lilac scarf' },
  goat:   { name: 'the goat', age: 3, kid: false, H: 130, role: 'the goat in the bathroom', animal: true },
};

const P = palette;
const SPECS = {
  salim:  { head: 0.098, leg: 0.45, shW: 0.25, hipW: 0.12, arm: 0.31, neck: 0.02 },
  hamad:  { head: 0.135, leg: 0.4, shW: 0.22, hipW: 0.11, arm: 0.3, neck: 0.02 },
  mariam: { head: 0.14, leg: 0.39, shW: 0.21, hipW: 0.11, arm: 0.3, neck: 0.02 },
};
const LOOKS = {
  salim:  { skin: P.skin, robe: P.white, robeShade: P.whiteShade, trim: P.gold, kumma: P.white, kummaInk: P.goldDeep, beard: true, sandals: '#7a5434', hem: 0.95 },
  hamad:  { skin: P.skinKid, robe: '#f1eee6', robeShade: '#d4cfc3', trim: P.teal, kumma: P.white, kummaInk: P.teal, sandals: '#4b5a8a', phone: true, hem: 0.93 },
  mariam: { skin: P.skinKid, robe: P.plum, robeShade: '#4f2953', trim: P.gold, scarf: P.lilac, scarfShade: P.lilacDeep, sandals: P.rose, hem: 0.96, lashes: true },
};

// ---------- geometry ----------
function star8(ctx, x, y, R, rot = 0) { // two overlapping squares
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = rot + i * Math.PI / 8, rr = i % 2 ? R * 0.76 : R;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
}
// fill + a fine gold edge + an inner silver hairline: the "inlay" look
function inlay(ctx, build, fill, edge = P.gold, w = 1.6) {
  build(); ctx.fillStyle = fill; ctx.fill();
  ctx.lineJoin = 'round'; ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke();
}
function facet(ctx, build, color, pts) { // a flat shaded facet clipped to a shape
  ctx.save(); build(); ctx.clip(); ctx.fillStyle = color; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.fill(); ctx.restore();
}
// A band of eight-point stars between a and b (clipped to the current shape by the caller).
function starBand(ctx, a, b, R, fill, edge) {
  const n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / (R * 2.3)));
  for (let i = 0; i <= n; i++) { const p = lerpP(a, b, i / n); star8(ctx, p.x, p.y, R, Math.PI / 8); ctx.fillStyle = fill; ctx.fill(); if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = 1; ctx.stroke(); } }
}

function drawHuman(ctx, who, t, talk, pose) {
  const L = LOOKS[who], meta = people[who], seed = hash(who + 'om');
  const R = rig(pose, t, seed, { kid: meta.kid });
  if (who === 'salim' && !R.sit && !R.kneel) R.lean += 0.015;
  const J = layout({ ...SPECS[who], H: meta.H }, R);
  const r = J.r, H = J.H;

  ctx.fillStyle = 'rgba(0,0,10,0.3)'; ctx.beginPath(); ctx.ellipse(J.hip.x, 2, H * 0.15, H * 0.02, 0, 0, 7); ctx.fill();

  // scarf back drape (Mariam)
  if (L.scarf) inlay(ctx, () => roundPoly(ctx, [{ x: J.head.x - r * 1.25, y: J.head.y - r * 0.2 }, { x: J.head.x + r * 1.25, y: J.head.y - r * 0.2 },
    { x: J.shR.x + r * 0.55, y: J.shR.y + r * 1.6 }, { x: J.shL.x - r * 0.55, y: J.shL.y + r * 1.6 }], r * 0.3), L.scarfShade, P.silver, 1.4);

  // feet (sandals) and a glimpse of ankle under the hem
  const legW = H * (meta.kid ? 0.07 : 0.06);
  for (const [h, k, f] of [[J.hipL, J.kneeL, J.footL], [J.hipR, J.kneeR, J.footR]]) {
    ctx.strokeStyle = L.skin; ctx.lineWidth = legW * 0.8; ctx.lineCap = 'butt';
    const a = alongLeg(h, k, f, 0.8), b = alongLeg(h, k, f, 0.97); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    inlay(ctx, () => roundPoly(ctx, [{ x: f.x - H * 0.022, y: f.y - H * 0.016 }, { x: f.x + H * 0.055, y: f.y - H * 0.012 }, { x: f.x + H * 0.055, y: f.y + 1 }, { x: f.x - H * 0.022, y: f.y + 1 }], H * 0.008), L.sandals, P.gold, 1.2);
  }
  // the robe: one long faceted A-line from shoulders to ankles, following the legs
  const hf = L.hem, pad = H * 0.045;
  const pl = alongLeg(J.hipL, J.kneeL, J.footL, hf), pr = alongLeg(J.hipR, J.kneeR, J.footR, hf);
  const kl = alongLeg(J.hipL, J.kneeL, J.footL, 0.5), kr = alongLeg(J.hipR, J.kneeR, J.footR, 0.5);
  const leftX = Math.min(pl.x, kl.x, J.hipL.x) - pad, rightX = Math.max(pr.x, kr.x, J.hipR.x) + pad;
  const robePts = [
    { x: J.shL.x - H * 0.022, y: J.shL.y - H * 0.004 }, { x: J.shR.x + H * 0.022, y: J.shR.y - H * 0.004 },
    { x: J.hipR.x + H * 0.04, y: J.hip.y }, { x: Math.max(kr.x + pad, J.hipR.x + H * 0.04), y: kr.y }, { x: Math.max(pr.x + pad, rightX - pad * 0.3), y: pr.y },
    { x: Math.min(pl.x - pad, leftX + pad * 0.3), y: pl.y }, { x: Math.min(kl.x - pad, J.hipL.x - H * 0.04), y: kl.y }, { x: J.hipL.x - H * 0.04, y: J.hip.y }];
  if (R.sit || R.kneel) { // seated: the lap drapes over the forward thigh
    robePts.splice(3, 2, { x: J.kneeR.x + pad * 0.6, y: J.kneeR.y - pad * 0.5 }, { x: pr.x + pad, y: pr.y });
  }
  const robe = () => roundPoly(ctx, robePts, H * 0.018);
  inlay(ctx, robe, L.robe, who === 'mariam' ? P.gold : P.silverDeep, 1.6);
  // facets: the far half in shade, crisp fold lines
  const hemMid = lerpP(robePts[4], robePts[5], 0.5);
  facet(ctx, robe, L.robeShade, [{ x: J.shL.x - H * 0.05, y: J.shL.y - 5 }, { x: J.shC.x - H * 0.01, y: J.shC.y }, { x: hemMid.x - H * 0.03, y: hemMid.y + 4 }, { x: robePts[5].x - 20, y: robePts[5].y + 4 }]);
  ctx.save(); robe(); ctx.clip();
  ctx.strokeStyle = L.robeShade; ctx.lineWidth = 1.6;
  for (const k of [-0.6, 0.35, 0.75]) { ctx.beginPath(); ctx.moveTo(lerpP(J.waist, J.shC, 0.2).x + k * H * 0.03, J.waist.y); ctx.lineTo(hemMid.x + k * H * 0.09, hemMid.y); ctx.stroke(); }
  // hem border: a band of stars
  starBand(ctx, { x: robePts[5].x, y: robePts[5].y - H * 0.022 }, { x: robePts[4].x, y: robePts[4].y - H * 0.022 }, H * 0.012, L.trim, null);
  ctx.restore();
  // neckline embroidery + the tassel (furakha) swinging
  ctx.strokeStyle = L.trim; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(J.shC.x - r * 0.35, J.shC.y - r * 0.05); ctx.lineTo(J.shC.x, J.shC.y + r * 0.35); ctx.lineTo(J.shC.x + r * 0.35, J.shC.y - r * 0.05); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(J.shC.x, J.shC.y + r * 0.35); ctx.lineTo(J.shC.x, J.shC.y + r * 1.4); ctx.stroke();
  if (who !== 'mariam') {
    const sw = 0.18 * Math.sin(t * 2.3 + seed * 4) + R.lean;
    const top = { x: J.shC.x + r * 0.05, y: J.shC.y + r * 0.35 }, end = { x: top.x + Math.sin(sw) * r * 1.0, y: top.y + Math.cos(sw) * r * 1.0 };
    ctx.strokeStyle = L.trim === P.gold ? P.goldDeep : L.trim; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(top.x, top.y); ctx.lineTo(end.x, end.y); ctx.stroke();
    ctx.fillStyle = L.trim; ctx.beginPath(); ctx.moveTo(end.x, end.y); ctx.lineTo(end.x - r * 0.12, end.y + r * 0.32); ctx.lineTo(end.x + r * 0.12, end.y + r * 0.32); ctx.closePath(); ctx.fill();
  }
  // neck + head
  ctx.fillStyle = L.skin; ctx.beginPath(); ctx.ellipse(J.neckTop.x, J.neckTop.y + 2, r * 0.32, r * 0.42, 0, 0, 7); ctx.fill();
  drawHead(ctx, who, L, J, R, t, talk, seed);

  // arms: long sleeves to the wrist, simple hands
  const armW = H * (meta.kid ? 0.07 : 0.06);
  for (const [s, e, h] of [[J.shL, J.elL, J.handL], [J.shR, J.elR, J.handR]]) {
    inlay(ctx, () => limbPath(ctx, [s, e, lerpP(e, h, 0.82)], [armW * 1.25, armW * 1.08, armW * 1.0]), L.robe, who === 'mariam' ? P.gold : P.silverDeep, 1.4);
    ctx.fillStyle = L.trim; ctx.save(); const c = lerpP(e, h, 0.8); ctx.translate(c.x, c.y); ctx.rotate(Math.atan2(h.y - e.y, h.x - e.x)); ctx.fillRect(-2, -armW * 0.5, 4, armW); ctx.restore();
    inlay(ctx, () => { ctx.beginPath(); ctx.ellipse(h.x, h.y, armW * 0.5, armW * 0.5, 0, 0, 7); }, L.skin, 'rgba(26,20,48,0.4)', 1);
  }
  if (L.phone) { // Hamad's phone, held up for one bar of signal: tiny bars on its screen
    const h = J.handR;
    ctx.save(); ctx.translate(h.x + armW * 0.2, h.y - armW * 0.5);
    inlay(ctx, () => roundPoly(ctx, [{ x: -r * 0.2, y: -r * 0.36 }, { x: r * 0.2, y: -r * 0.36 }, { x: r * 0.2, y: r * 0.36 }, { x: -r * 0.2, y: r * 0.36 }], r * 0.06), P.ink, P.silver, 1.2);
    const bars = Math.floor((t * 1.3) % 2); // one bar, zero bars, one bar
    ctx.fillStyle = '#8fe3ff'; for (let i = 0; i < 4; i++) { ctx.globalAlpha = i < bars ? 1 : 0.25; ctx.fillRect(-r * 0.12 + i * r * 0.07, r * 0.1 - i * r * 0.05, r * 0.05, r * 0.06 + i * r * 0.05); }
    ctx.globalAlpha = 1; ctx.restore();
  }
}

function drawHead(ctx, who, L, J, R, t, talk, seed) {
  const r = J.r, kid = people[who].kid;
  ctx.save(); ctx.translate(J.head.x, J.head.y); ctx.rotate(J.headAngle);
  const fx = R.faceX * r * 0.55, fy = R.faceY * r * 0.55;
  if (!L.scarf) for (const s of [-1, 1]) { ctx.fillStyle = L.skin; ctx.beginPath(); ctx.ellipse(s * r * 0.95 + fx * 0.3, r * 0.12, r * 0.18, r * 0.26, 0, 0, 7); ctx.fill(); }
  inlay(ctx, () => { ctx.beginPath(); ctx.ellipse(0, r * 0.03, r * 0.97, r * 1.03, 0, 0, 7); }, L.skin, 'rgba(26,20,48,0.35)', 1.2);
  // hair under the cap (black for the children, white for Jaddi)
  if (!L.scarf) { ctx.fillStyle = L.beard ? '#e9e6df' : '#1d1612'; ctx.beginPath(); ctx.ellipse(0, -r * 0.42, r * 1.0, r * 0.55, 0, Math.PI, 0); ctx.fill(); for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * r * 0.85, -r * 0.2, r * 0.17, r * 0.32, 0, 0, 7); ctx.fill(); } }
  // kumma: the embroidered Omani cap, eight-point stars in rows
  if (L.kumma) {
    const cap = () => roundPoly(ctx, [{ x: -r * 0.98, y: -r * 0.3 }, { x: -r * 0.92, y: -r * 1.05 }, { x: r * 0.92, y: -r * 1.05 }, { x: r * 0.98, y: -r * 0.3 }], [r * 0.12, r * 0.45, r * 0.45, r * 0.12]);
    inlay(ctx, cap, L.kumma, L.kummaInk, 1.6);
    ctx.save(); cap(); ctx.clip();
    for (let row = 0; row < 3; row++) for (let i = -3; i <= 3; i++) {
      const x = i * r * 0.32 + (row % 2) * r * 0.16, y = -r * 0.48 - row * r * 0.22;
      star8(ctx, x, y, r * 0.1, Math.PI / 8); ctx.strokeStyle = L.kummaInk; ctx.lineWidth = 1.2; ctx.stroke();
    }
    ctx.fillStyle = L.kummaInk; ctx.fillRect(-r, -r * 0.4, r * 2, r * 0.08);
    ctx.restore();
  }
  // Mariam's lilac scarf framing the face, an eight-point star border
  if (L.scarf) {
    const sc = () => { ctx.beginPath(); ctx.ellipse(0, -r * 0.05, r * 1.25, r * 1.3, 0, 0, Math.PI * 2); ctx.ellipse(fx * 0.4, r * 0.12, r * 0.8, r * 0.9, 0, 0, Math.PI * 2, true); };
    sc(); ctx.fillStyle = L.scarf; ctx.fill('evenodd'); ctx.strokeStyle = P.silver; ctx.lineWidth = 1.4; ctx.stroke();
    for (let i = 0; i < 11; i++) { const a = Math.PI * (1.08 + i * 0.084); star8(ctx, Math.cos(a) * r * 1.03 + fx * 0.2, Math.sin(a) * r * 1.08, r * 0.08, Math.PI / 8); ctx.fillStyle = P.white; ctx.fill(); }
  }
  // face
  const eY = r * 0.12 + fy, eX = r * (kid ? 0.38 : 0.36), ew = r * (kid ? 0.17 : 0.13), eh = r * (kid ? 0.15 : 0.1);
  const bl = blinkAmt(t, seed);
  for (const s of [-1, 1]) {
    const ex = s * eX + fx;
    if (R.eyesHappy || bl > 0.65) {
      ctx.strokeStyle = P.ink; ctx.lineWidth = Math.max(2.2, r * 0.07); ctx.lineCap = 'round'; ctx.beginPath();
      if (R.eyesHappy) ctx.arc(ex, eY + eh * 0.6, ew * 0.9, Math.PI * 1.15, Math.PI * 1.85); else { ctx.moveTo(ex - ew, eY); ctx.lineTo(ex + ew, eY); }
      ctx.stroke();
    } else { // almond eye, drawn as two arcs
      const h = eh * (1 - bl);
      ctx.fillStyle = '#fbf8f0'; ctx.beginPath(); ctx.moveTo(ex - ew, eY); ctx.quadraticCurveTo(ex, eY - h * 2, ex + ew, eY); ctx.quadraticCurveTo(ex, eY + h * 2, ex - ew, eY); ctx.fill();
      ctx.fillStyle = '#2b1a12'; ctx.beginPath(); ctx.arc(ex + R.gazeX * ew * 0.35, eY + R.gazeY * h * 0.35, Math.min(h * 1.05, ew * 0.55), 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + R.gazeX * ew * 0.35 + ew * 0.2, eY - h * 0.35, ew * 0.17, 0, 7); ctx.fill();
      ctx.strokeStyle = P.ink; ctx.lineWidth = L.lashes ? 2.2 : 1.4; ctx.beginPath(); ctx.moveTo(ex - ew, eY); ctx.quadraticCurveTo(ex, eY - h * 2, ex + ew, eY); ctx.stroke();
    }
    const by = eY - eh * 2.1 - r * 0.06 - R.brows * r * 0.05, tilt = R.mood === 'sad' ? -s * 0.35 : -0.05 * s;
    ctx.strokeStyle = L.beard ? '#e9e6df' : '#1d1612'; ctx.lineWidth = Math.max(2.5, r * (L.beard ? 0.11 : 0.075)); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ex - ew * 1.1, by + Math.sin(tilt) * ew); ctx.lineTo(ex + ew * 1.1, by - Math.sin(tilt) * ew); ctx.stroke();
    if (kid) { ctx.fillStyle = 'rgba(196,106,122,0.35)'; ctx.beginPath(); ctx.arc(s * r * 0.58 + fx, r * 0.47 + fy, r * 0.14, 0, 7); ctx.fill(); }
  }
  // nose: a clean geometric wedge
  ctx.fillStyle = 'rgba(120,70,40,0.45)'; ctx.beginPath(); ctx.moveTo(fx * 1.2, r * 0.2 + fy); ctx.lineTo(fx * 1.2 + r * 0.11, r * 0.42 + fy); ctx.lineTo(fx * 1.2 - r * 0.06, r * 0.42 + fy); ctx.closePath(); ctx.fill();
  const mY = r * (L.beard ? 0.66 : 0.62) + fy, o = mouthOpen(talk);
  if (L.beard) { // Jaddi's white beard: faceted, pointed
    inlay(ctx, () => { ctx.beginPath(); ctx.moveTo(-r * 0.9 + fx * 0.4, r * 0.15); ctx.lineTo(-r * 0.7 + fx, r * 0.85); ctx.lineTo(-r * 0.25 + fx, r * 1.25); ctx.lineTo(fx, r * 1.42); ctx.lineTo(r * 0.25 + fx, r * 1.25); ctx.lineTo(r * 0.7 + fx, r * 0.85); ctx.lineTo(r * 0.9 + fx * 0.4, r * 0.15); ctx.lineTo(r * 0.55 + fx, r * 0.5); ctx.lineTo(fx, r * 0.52); ctx.lineTo(-r * 0.55 + fx, r * 0.5); ctx.closePath(); }, '#f1eee8', P.silverDeep, 1.2);
    ctx.strokeStyle = '#c9c4ba'; ctx.lineWidth = 1.2; for (const k of [-0.4, 0, 0.4]) { ctx.beginPath(); ctx.moveTo(fx + k * r, r * 0.9); ctx.lineTo(fx + k * r * 0.5, r * 1.25); ctx.stroke(); }
  }
  if (o > 0.02) {
    ctx.fillStyle = '#5a1e24'; ctx.beginPath(); ctx.ellipse(fx, mY + r * 0.04, r * (0.17 + 0.03 * o), r * (0.05 + 0.2 * o), 0, 0, 7); ctx.fill();
  } else {
    ctx.strokeStyle = L.beard ? '#8a4a40' : '#9a3a3e'; ctx.lineWidth = Math.max(2, r * 0.065); ctx.lineCap = 'round';
    const c = R.mood === 'sad' ? -1 : (R.mood === 'happy' ? 1.4 : 0.8);
    ctx.beginPath(); ctx.moveTo(fx - r * 0.2, mY); ctx.quadraticCurveTo(fx, mY + c * r * 0.13, fx + r * 0.2, mY); ctx.stroke();
  }
  if (L.beard) { ctx.fillStyle = '#f1eee8'; ctx.strokeStyle = P.silverDeep; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(fx - r * 0.45, mY - r * 0.02); ctx.lineTo(fx, mY - r * 0.18); ctx.lineTo(fx + r * 0.45, mY - r * 0.02); ctx.lineTo(fx, mY - r * 0.07); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}

// ---------- the goat (side view, faces +x), faceted ----------
function drawGoat(ctx, t, talk, pose) {
  const U = 130, seed = 0.71;
  const coat = '#e9dfcb', patch = '#6b4630', shade = '#cbbd9f', horn = '#9c8c74';
  let body = { x: 0, y: -U * 0.55 }, headUp = 0, headDown = 0, bounce = 0, tail = Math.sin(t * 6) * 0.4, mode = 'stand', step = [0, 0, 0, 0], chew = 0, eyesShut = false;
  const ph = t * Math.PI * 2 * 1.5;
  switch (pose) {
    case 'walk': step = [Math.sin(ph), Math.sin(ph + Math.PI), Math.sin(ph + Math.PI), Math.sin(ph)].map(v => v * 0.4); bounce = 2.5 * Math.abs(Math.cos(ph)); break;
    case 'sit': case 'kneel': case 'sad': mode = 'lie'; body = { x: 0, y: -U * 0.25 }; headDown = pose === 'sad' ? 0.5 : 0; break;
    case 'happy': bounce = 14 * Math.abs(Math.sin(t * Math.PI * 2)); headUp = 0.2; tail = Math.sin(t * 14) * 0.6; break;
    case 'lookUp': case 'sing': headUp = pose === 'sing' ? 1 : 0.75; break;
    case 'hug': headDown = 0.3; eyesShut = true; break;
    case 'point': headDown = 0.1; step[2] = 0.7; break;
    default: chew = Math.sin(t * 9) > 0 ? 1 : 0; break;
  }
  ctx.fillStyle = 'rgba(0,0,10,0.3)'; ctx.beginPath(); ctx.ellipse(0, 2, U * 0.45, U * 0.045, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(0, -bounce);
  const legW = U * 0.075;
  const leg = (x, a, col) => {
    if (mode === 'lie') { inlay(ctx, () => limbPath(ctx, [{ x: body.x + x, y: body.y + U * 0.1 }, { x: body.x + x + U * 0.18, y: -U * 0.04 }], legW), col, P.silverDeep, 1); return; }
    const top = { x: body.x + x, y: body.y + U * 0.1 }, foot = { x: top.x + Math.sin(a) * U * 0.3, y: -Math.max(0, Math.sin(a)) * U * 0.06 };
    inlay(ctx, () => limbPath(ctx, [top, lerpP(top, foot, 0.5), foot], [legW * 1.3, legW * 0.9, legW * 0.8]), col, P.silverDeep, 1);
    ctx.fillStyle = '#3a2a20'; ctx.fillRect(foot.x - legW * 0.45, foot.y - legW * 0.5, legW * 0.9, legW * 0.55);
  };
  leg(-U * 0.24, step[1], shade); leg(U * 0.22, step[0], shade);
  // tail: a short flick
  ctx.save(); ctx.translate(body.x - U * 0.36, body.y - U * 0.08); ctx.rotate(-0.8 + tail);
  inlay(ctx, () => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-U * 0.04, -U * 0.14); ctx.lineTo(U * 0.04, -U * 0.02); ctx.closePath(); }, coat, P.silverDeep, 1); ctx.restore();
  // body: a faceted hexagon with a brown saddle patch
  const bodyPath = () => { ctx.beginPath(); ctx.moveTo(body.x - U * 0.38, body.y - U * 0.06); ctx.lineTo(body.x - U * 0.28, body.y - U * 0.16); ctx.lineTo(body.x + U * 0.26, body.y - U * 0.16); ctx.lineTo(body.x + U * 0.36, body.y - U * 0.04); ctx.lineTo(body.x + U * 0.28, body.y + U * 0.14); ctx.lineTo(body.x - U * 0.3, body.y + U * 0.14); ctx.closePath(); };
  inlay(ctx, bodyPath, coat, P.silverDeep, 1.4);
  facet(ctx, bodyPath, patch, [{ x: body.x - U * 0.1, y: body.y - U * 0.2 }, { x: body.x + U * 0.14, y: body.y - U * 0.2 }, { x: body.x + U * 0.06, y: body.y + U * 0.04 }, { x: body.x - U * 0.16, y: body.y + U * 0.02 }]);
  facet(ctx, bodyPath, 'rgba(0,0,0,0.1)', [{ x: body.x - U * 0.5, y: body.y + U * 0.04 }, { x: body.x + U * 0.5, y: body.y + U * 0.06 }, { x: body.x + U * 0.5, y: body.y + U * 0.3 }, { x: body.x - U * 0.5, y: body.y + U * 0.3 }]);
  leg(-U * 0.18, step[3], coat); leg(U * 0.28, step[2], coat);
  // neck + head
  const head = { x: body.x + U * 0.4, y: body.y - U * 0.24 + headDown * U * 0.24 - headUp * U * 0.05 };
  inlay(ctx, () => limbPath(ctx, [{ x: body.x + U * 0.24, y: body.y - U * 0.04 }, head], [U * 0.22, U * 0.17]), coat, P.silverDeep, 1.2);
  ctx.save(); ctx.translate(head.x, head.y); ctx.rotate(-headUp * 0.8 + headDown * 0.5); ctx.scale(1.3, 1.3);
  // horns curving back
  ctx.strokeStyle = horn; ctx.lineWidth = U * 0.035; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-U * 0.02, -U * 0.08); ctx.quadraticCurveTo(-U * 0.08, -U * 0.2, -U * 0.16, -U * 0.14); ctx.stroke();
  const headPath = () => { ctx.beginPath(); ctx.moveTo(-U * 0.08, -U * 0.08); ctx.lineTo(U * 0.06, -U * 0.09); ctx.lineTo(U * 0.2, U * 0.02); ctx.lineTo(U * 0.18, U * 0.08); ctx.lineTo(U * 0.04, U * 0.08); ctx.lineTo(-U * 0.08, U * 0.03); ctx.closePath(); };
  inlay(ctx, headPath, coat, P.silverDeep, 1.3);
  facet(ctx, headPath, patch, [{ x: U * 0.02, y: -U * 0.12 }, { x: U * 0.14, y: -U * 0.1 }, { x: U * 0.2, y: U * 0.01 }, { x: U * 0.1, y: U * 0.0 }]);
  // ear
  const ea = 0.3 + 0.15 * Math.sin(t * 2.7) + (pose === 'sad' ? 0.6 : 0);
  ctx.save(); ctx.translate(-U * 0.04, -U * 0.04); ctx.rotate(ea); inlay(ctx, () => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-U * 0.15, U * 0.04); ctx.lineTo(-U * 0.02, U * 0.05); ctx.closePath(); }, shade, P.silverDeep, 1); ctx.restore();
  // beard tuft
  ctx.fillStyle = shade; ctx.beginPath(); ctx.moveTo(U * 0.08, U * 0.08); ctx.lineTo(U * 0.13, U * (0.17 + chew * 0.01)); ctx.lineTo(U * 0.15, U * 0.08); ctx.closePath(); ctx.fill();
  // eye (goats' sideways pupil)
  const bl = blinkAmt(t, seed);
  if (bl > 0.6 || eyesShut) { ctx.strokeStyle = P.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(U * 0.02, -U * 0.02); ctx.lineTo(U * 0.07, -U * 0.02); ctx.stroke(); }
  else { ctx.fillStyle = '#e8c35a'; ctx.beginPath(); ctx.arc(U * 0.045, -U * 0.025, U * 0.03, 0, 7); ctx.fill(); ctx.fillStyle = P.ink; ctx.fillRect(U * 0.025, -U * 0.031, U * 0.04, U * 0.012); }
  // mouth: opens only with talk (a bleat)
  const o = mouthOpen(talk);
  if (o > 0.02) { ctx.fillStyle = '#5a1e24'; ctx.beginPath(); ctx.ellipse(U * 0.16, U * 0.075, U * 0.035, U * 0.01 + U * 0.03 * o, 0, 0, 7); ctx.fill(); }
  else { ctx.strokeStyle = P.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(U * 0.12, U * 0.07); ctx.lineTo(U * 0.18, U * 0.065); ctx.stroke(); }
  ctx.fillStyle = P.ink; ctx.beginPath(); ctx.arc(U * 0.19, U * 0.03, U * 0.012, 0, 7); ctx.fill();
  ctx.restore();
  ctx.restore();
}

export function drawPerson(ctx, who, { x = 0, y = 0, scale = 1, t = 0, talk = 0, pose = 'stand', facing = 1 } = {}) {
  if (!people[who]) return;
  begin(ctx, { x, y, scale, facing });
  try {
    if (who === 'goat') drawGoat(ctx, t, talk, pose);
    else drawHuman(ctx, who, t, talk, pose);
  } finally { ctx.restore(); }
}
