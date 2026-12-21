// brazil.js: the Brazil family and neighbours (a hillside above Rio), in BOLD BRAZILIAN MODERNISM:
// big flat colour blocks with no outlines, round swelling volumes shaded by one flat darker crescent,
// green / yellow / blue / pink, the black-and-white Copacabana wave, and a bouncy samba lilt in every pose.
// drawPerson(ctx, who, {x, y, scale, t, talk, pose, facing}) draws with the feet at (x, y).
import { rig, layout, limbPath, blinkAmt, hash, lerpP, alongLeg, blobPath, roundPoly, mouthOpen, begin } from './pose.js';

export const palette = {
  green: '#1f9a5a', greenDeep: '#11693c', yellow: '#f6c833', blue: '#1d5fbf', sky: '#6fc3ea', pink: '#f06aa0',
  rose: '#f7a8c4', orange: '#f08a24', red: '#d63b2f', black: '#1b1b1b', white: '#fbf7ee', scrubs: '#2fb3a6',
  scrubsDeep: '#1f8379', skinA: '#b9774c', skinB: '#8e5534', skinC: '#c98d62', skinD: '#6e3f26', cream: '#f8e7c4',
};

export const people = {
  bia:      { name: 'Bia', age: 10, kid: true, H: 288, role: 'big sister' },
  davi:     { name: 'Davi', age: 8, kid: true, H: 262, role: '8 today, holds the used phone' },
  mae:      { name: 'Mãe (Lúcia)', age: 38, kid: false, H: 418, role: 'their mother, a nurse in scrubs' },
  seujorge: { name: 'Seu Jorge', age: 64, kid: false, H: 400, role: 'the baker' },
  cida:     { name: 'Dona Cida', age: 70, kid: false, H: 372, role: 'stitched the shirt, a seamstress' },
  beto:     { name: 'Tio Beto', age: 45, kid: false, H: 430, role: 'fixed the phone screen' },
};

const SPECS = {
  bia:      { head: 0.13, leg: 0.41, shW: 0.22, hipW: 0.12, arm: 0.31, neck: 0.024 },
  davi:     { head: 0.135, leg: 0.39, shW: 0.23, hipW: 0.12, arm: 0.3, neck: 0.02 },
  mae:      { head: 0.098, leg: 0.46, shW: 0.22, hipW: 0.12, arm: 0.31, neck: 0.03 },
  seujorge: { head: 0.104, leg: 0.4, shW: 0.27, hipW: 0.15, arm: 0.3, neck: 0.012 },
  cida:     { head: 0.104, leg: 0.4, shW: 0.25, hipW: 0.15, arm: 0.29, neck: 0.012 },
  beto:     { head: 0.094, leg: 0.47, shW: 0.23, hipW: 0.11, arm: 0.32, neck: 0.03 },
};

const P = palette;
const LOOKS = {
  bia:  { skin: P.skinA, hair: '#2a1a14', hairStyle: 'long', top: 'floral', sleeve: P.pink, short: true, bottom: P.yellow, bottomLen: 0.35, shoes: P.white, lashes: true },
  davi: { skin: P.skinC, hair: '#4a2a18', hairStyle: 'messy', top: P.blue, sleeve: P.blue, short: true, bottom: P.green, bottomLen: 0.4, shoes: P.red, phone: true },
  mae:  { skin: P.skinB, hair: '#1e120c', hairStyle: 'bun', top: P.scrubs, sleeve: P.scrubs, short: true, bottom: P.scrubs, bottomLen: 1, shoes: P.white, stethoscope: true, lashes: true },
  seujorge: { skin: P.skinD, hair: '#d8d2c4', hairStyle: 'short', top: P.yellow, sleeve: P.yellow, short: true, bottom: '#6b4a2b', bottomLen: 1, shoes: P.black, apron: true, toque: true, moustache: true, belly: true },
  cida: { skin: P.skinC, hair: '#d9d4cc', hairStyle: 'bunGrey', top: 'leaves', sleeve: P.orange, short: true, dress: 'leaves', shoes: P.pink, glasses: true, tape: true, lashes: true, belly: true },
  beto: { skin: P.skinA, hair: '#24160f', hairStyle: 'short', top: 'waves', sleeve: 'waves', short: true, bottom: P.blue, bottomLen: 1, shoes: '#6b4a2b', cap: P.green, moustache: true },
};

// ---------- fills ----------
const patCache = new WeakMap();
function mkCanvas(w, h) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
}
function pattern(ctx, key) {
  let m = patCache.get(ctx); if (!m) { m = {}; patCache.set(ctx, m); }
  if (m[key]) return m[key];
  let c;
  if (key === 'waves') { // the Copacabana promenade wave, black on white
    c = mkCanvas(40, 24); const g = c.getContext('2d');
    g.fillStyle = P.white; g.fillRect(0, 0, 40, 24);
    g.fillStyle = P.black; g.beginPath();
    for (let x = 0; x <= 40; x++) g.lineTo(x, 7 + 5 * Math.sin(x / 40 * Math.PI * 2));
    for (let x = 40; x >= 0; x--) g.lineTo(x, 16 + 5 * Math.sin(x / 40 * Math.PI * 2));
    g.closePath(); g.fill();
  } else if (key === 'floral') { // big flat flowers on pink
    c = mkCanvas(44, 44); const g = c.getContext('2d');
    g.fillStyle = P.pink; g.fillRect(0, 0, 44, 44);
    const fl = (x, y, col) => { g.fillStyle = col; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(x + Math.cos(i * Math.PI / 2) * 4, y + Math.sin(i * Math.PI / 2) * 4, 4, 4, 0, 0, 7); g.fill(); } g.fillStyle = P.yellow; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); };
    fl(10, 10, P.white); fl(32, 30, P.rose); fl(34, 6, P.white); fl(8, 36, P.rose);
  } else if (key === 'leaves') { // Burle Marx leaves on orange
    c = mkCanvas(48, 48); const g = c.getContext('2d');
    g.fillStyle = P.orange; g.fillRect(0, 0, 48, 48);
    const lf = (x, y, a, col) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, 11, 4.5, 0, 0, 7); g.fill(); g.restore(); };
    lf(12, 12, 0.6, P.green); lf(36, 32, -0.5, P.greenDeep); lf(36, 10, 2.2, P.pink); lf(12, 38, -2, P.yellow);
  }
  m[key] = ctx.createPattern(c, 'repeat');
  return m[key];
}
const fillOf = (ctx, f) => (f.startsWith('#') ? f : pattern(ctx, f));

// One modernist volume: a flat fill plus a darker crescent on the far (-x) side.
function vol(ctx, build, fill, depth = 8, shadow = 'rgba(20,10,30,0.2)') {
  build(ctx); ctx.fillStyle = fillOf(ctx, fill); ctx.fill();
  if (!depth) return;
  ctx.save(); build(ctx); ctx.clip();
  ctx.fillStyle = shadow; ctx.fillRect(-2000, -2000, 4000, 4000);
  ctx.translate(depth, -depth * 0.25); build(ctx); ctx.fillStyle = fillOf(ctx, fill); ctx.fill();
  ctx.restore();
}
const ell = (x, y, rx, ry, rot = 0) => ctx => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); };

function drawHuman(ctx, who, t, talk, pose) {
  const L = LOOKS[who], meta = people[who], seed = hash(who + 'br');
  const R = rig(pose, t, seed, { kid: meta.kid, bounce: 1 });
  const J = layout({ ...SPECS[who], H: meta.H }, R);
  const r = J.r, H = J.H;

  ctx.fillStyle = 'rgba(20,40,20,0.2)'; ctx.beginPath(); ctx.ellipse(J.hip.x, 2, H * 0.16, H * 0.02, 0, 0, 7); ctx.fill();

  // hair behind
  if (L.hairStyle === 'long') {
    const h = J.head, sw = 0.06 * Math.sin(t * 2.2 + seed * 5);
    vol(ctx, () => blobPath(ctx, [{ x: h.x - r * 1.1, y: h.y - r * 0.2 }, { x: h.x - r * (1.3 - sw), y: h.y + r * 1.4 },
      { x: h.x - r * (0.9 - sw * 2), y: h.y + r * 2.4 }, { x: h.x + r * (0.9 + sw * 2), y: h.y + r * 2.4 }, { x: h.x + r * (1.3 + sw), y: h.y + r * 1.4 },
      { x: h.x + r * 1.1, y: h.y - r * 0.2 }, { x: h.x, y: h.y - r * 1.25 }]), L.hair, 10, 'rgba(255,255,255,0.08)');
  }

  // legs: big rounded Tarsila legs, bare below shorts; trousers to the shoe
  const legW = H * (meta.kid ? 0.085 : 0.075);
  for (const [h, k, f] of [[J.hipL, J.kneeL, J.footL], [J.hipR, J.kneeR, J.footR]]) {
    vol(ctx, () => limbPath(ctx, [h, k, f], [legW * 1.1, legW * 0.95, legW * 0.85]), L.skin, legW * 0.25);
    if (L.bottom && !L.dress) {
      const end = alongLeg(h, k, f, L.bottomLen * 0.97);
      const pts = L.bottomLen > 0.5 ? [h, k, end] : [h, end];
      const wd = L.bottomLen > 0.5 ? [legW * 1.25, legW * 1.12, legW * 1.05] : [legW * 1.3, legW * 1.3];
      vol(ctx, () => limbPath(ctx, pts, wd), L.bottom, legW * 0.25);
    }
    vol(ctx, ell(f.x + H * 0.022, f.y - H * 0.016, H * 0.048, H * 0.024), L.shoes, 4);
  }
  // torso
  const tc = lerpP(J.shC, J.hip, 0.5);
  const torso = () => roundPoly(ctx, [
    { x: J.shL.x - H * 0.02, y: J.shL.y - H * 0.008 }, { x: J.shR.x + H * 0.02, y: J.shR.y - H * 0.008 },
    { x: J.hipR.x + H * (L.belly ? 0.06 : 0.025), y: J.hip.y + H * 0.02 }, { x: J.hipL.x - H * (L.belly ? 0.06 : 0.025), y: J.hip.y + H * 0.02 }],
  [H * 0.05, H * 0.05, H * 0.035, H * 0.035]);
  if (L.dress) { // Dona Cida: a leafy dress to mid-calf
    const pl = alongLeg(J.hipL, J.kneeL, J.footL, 0.8), pr = alongLeg(J.hipR, J.kneeR, J.footR, 0.8);
    vol(ctx, () => blobPath(ctx, [{ x: J.shL.x - H * 0.02, y: J.shL.y }, { x: J.shR.x + H * 0.02, y: J.shR.y },
      { x: J.hipR.x + H * 0.08, y: J.hip.y }, { x: pr.x + H * 0.07, y: pr.y }, { x: (pl.x + pr.x) / 2, y: Math.max(pl.y, pr.y) + H * 0.02 },
      { x: pl.x - H * 0.07, y: pl.y }, { x: J.hipL.x - H * 0.08, y: J.hip.y }]), L.dress, 12);
  } else vol(ctx, torso, L.top, 12);
  if (L.belly) { ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.ellipse(tc.x + H * 0.01, tc.y + H * 0.04, H * 0.07, H * 0.06, 0, 0, 7); ctx.fill(); }
  if (L.apron) { // Seu Jorge's flour-white apron
    vol(ctx, () => roundPoly(ctx, [{ x: J.shC.x - H * 0.05, y: J.shC.y + H * 0.03 }, { x: J.shC.x + H * 0.05, y: J.shC.y + H * 0.03 },
      { x: J.hip.x + H * 0.1, y: J.hip.y + H * 0.13 }, { x: J.hip.x - H * 0.1, y: J.hip.y + H * 0.13 }], H * 0.02), '#fbf7ee', 8, 'rgba(40,60,120,0.12)');
    ctx.fillStyle = 'rgba(220,200,160,0.6)'; ctx.beginPath(); ctx.ellipse(J.hip.x + H * 0.03, J.hip.y + H * 0.05, H * 0.025, H * 0.015, 0.4, 0, 7); ctx.fill(); // a dusting of flour
  }
  if (who === 'mae') { // scrubs V-neck + ID badge
    ctx.fillStyle = P.scrubsDeep; ctx.beginPath(); ctx.moveTo(J.shC.x - r * 0.45, J.shC.y - 2); ctx.lineTo(J.shC.x, J.shC.y + r * 0.7); ctx.lineTo(J.shC.x + r * 0.45, J.shC.y - 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = L.skin; ctx.beginPath(); ctx.moveTo(J.shC.x - r * 0.32, J.shC.y - 2); ctx.lineTo(J.shC.x, J.shC.y + r * 0.52); ctx.lineTo(J.shC.x + r * 0.32, J.shC.y - 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.white; ctx.fillRect(J.shC.x + r * 0.45, J.shC.y + r * 0.9, r * 0.32, r * 0.42);
    ctx.fillStyle = P.blue; ctx.fillRect(J.shC.x + r * 0.45, J.shC.y + r * 0.9, r * 0.32, r * 0.1);
  }
  // neck + head
  ctx.fillStyle = L.skin; ctx.beginPath(); ctx.ellipse(J.neckTop.x, J.neckTop.y + 3, r * 0.34, r * 0.45, 0, 0, 7); ctx.fill();
  if (L.stethoscope) {
    ctx.strokeStyle = '#2b2b33'; ctx.lineWidth = r * 0.09; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(J.shC.x - r * 0.5, J.shC.y - r * 0.15); ctx.quadraticCurveTo(J.shC.x - r * 0.55, J.shC.y + r * 0.9, J.shC.x - r * 0.15, J.shC.y + r * 1.1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(J.shC.x + r * 0.5, J.shC.y - r * 0.15); ctx.quadraticCurveTo(J.shC.x + r * 0.35, J.shC.y + r * 0.5, J.shC.x - r * 0.15, J.shC.y + r * 1.1); ctx.stroke();
    ctx.fillStyle = '#c9ced6'; ctx.beginPath(); ctx.arc(J.shC.x - r * 0.15, J.shC.y + r * 1.2, r * 0.13, 0, 7); ctx.fill();
  }
  if (L.tape) { // Dona Cida's yellow tape measure round her neck
    ctx.strokeStyle = P.yellow; ctx.lineWidth = r * 0.13; ctx.lineCap = 'butt';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(J.shC.x + s * r * 0.4, J.shC.y - r * 0.1); ctx.quadraticCurveTo(J.shC.x + s * r * 0.5, J.shC.y + r * 0.8, J.shC.x + s * r * 0.35, J.shC.y + r * 1.4 + s * r * 0.1); ctx.stroke(); }
  }
  drawHead(ctx, who, L, J, R, t, talk, seed);

  // arms: short sleeves, then big rounded arms and paddle hands
  const armW = H * (meta.kid ? 0.072 : 0.062);
  for (const [s, e, h] of [[J.shL, J.elL, J.handL], [J.shR, J.elR, J.handR]]) {
    vol(ctx, () => limbPath(ctx, [s, e, h], [armW * 1.15, armW * 0.95, armW * 0.85]), L.skin, armW * 0.25);
    vol(ctx, () => limbPath(ctx, [lerpP(s, e, 0.08), lerpP(s, e, 0.62)], [armW * 1.3, armW * 1.2]), L.sleeve, armW * 0.25);
    vol(ctx, ell(h.x, h.y, armW * 0.66, armW * 0.62), L.skin, armW * 0.2);
  }
  if (L.phone) { // Davi's used phone: cracked-new screen glowing in his hand
    const h = R.pose === 'hug' ? lerpP(J.handL, J.handR, 0.5) : J.handR;
    ctx.save(); ctx.translate(h.x + armW * 0.25, h.y - armW * 0.35); ctx.rotate(-0.25);
    ctx.fillStyle = P.black; roundPoly(ctx, [{ x: -r * 0.2, y: -r * 0.36 }, { x: r * 0.2, y: -r * 0.36 }, { x: r * 0.2, y: r * 0.36 }, { x: -r * 0.2, y: r * 0.36 }], r * 0.07); ctx.fill();
    ctx.fillStyle = P.sky; ctx.fillRect(-r * 0.15, -r * 0.29, r * 0.3, r * 0.56);
    ctx.restore();
    vol(ctx, ell(h.x, h.y, armW * 0.5, armW * 0.45), L.skin, 0); // thumb over the phone
  }
}

function drawHead(ctx, who, L, J, R, t, talk, seed) {
  const r = J.r, kid = people[who].kid;
  ctx.save(); ctx.translate(J.head.x, J.head.y); ctx.rotate(J.headAngle);
  const fx = R.faceX * r * 0.6, fy = R.faceY * r * 0.55;
  for (const s of [-1, 1]) vol(ctx, ell(s * r * 0.92 + fx * 0.3, r * 0.15, r * 0.2, r * 0.27), L.skin, 0);
  vol(ctx, ell(0, r * 0.04, r * 0.98, r * 1.04), L.skin, r * 0.22);
  // hair (flat masses with one lighter sweep)
  const hair = (pts, sheen = true) => { blobPath(ctx, pts); ctx.fillStyle = L.hair; ctx.fill(); if (sheen) { ctx.save(); blobPath(ctx, pts); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = r * 0.12; ctx.beginPath(); ctx.arc(-r * 0.2, r * 0.3, r * 1.15, -2.1, -1.2); ctx.stroke(); ctx.restore(); } };
  if (L.hairStyle === 'long') hair([{ x: -r * 1.1, y: r * 0.4 }, { x: -r * 1.05, y: -r * 0.8 }, { x: 0, y: -r * 1.3 }, { x: r * 1.05, y: -r * 0.8 }, { x: r * 1.1, y: r * 0.4 }, { x: r * 0.75, y: -r * 0.45 }, { x: -r * 0.3, y: -r * 0.6 }]);
  else if (L.hairStyle === 'messy') { // Davi: tufts that bounce
    const b = Math.sin(t * 6 + seed) * r * 0.04;
    hair([{ x: -r * 1.05, y: -r * 0.1 }, { x: -r * 1.2, y: -r * 0.75 }, { x: -r * 0.7, y: -r * 1.2 + b }, { x: -r * 0.15, y: -r * 1.45 }, { x: r * 0.45, y: -r * 1.3 + b },
      { x: r * 1.15, y: -r * 1.0 }, { x: r * 1.05, y: -r * 0.1 }, { x: r * 0.7, y: -r * 0.55 }, { x: r * 0.1, y: -r * 0.42 }, { x: -r * 0.6, y: -r * 0.58 }]);
  } else if (L.hairStyle === 'bun' || L.hairStyle === 'bunGrey') {
    hair([{ x: -r * 1.05, y: r * 0.15 }, { x: -r * 1.0, y: -r * 0.75 }, { x: 0, y: -r * 1.12 }, { x: r * 1.0, y: -r * 0.75 }, { x: r * 1.05, y: r * 0.15 }, { x: r * 0.6, y: -r * 0.55 }, { x: -r * 0.6, y: -r * 0.55 }], false);
    ctx.fillStyle = L.hair; ctx.beginPath(); ctx.arc(r * 0.1, -r * 1.2, r * 0.42, 0, 7); ctx.fill();
    if (who === 'mae') { ctx.fillStyle = P.pink; ctx.fillRect(-r * 0.25, -r * 1.02, r * 0.6, r * 0.1); }
  } else if (L.hairStyle === 'short') hair([{ x: -r * 1.02, y: -r * 0.05 }, { x: -r * 0.95, y: -r * 0.8 }, { x: 0, y: -r * 1.1 }, { x: r * 0.95, y: -r * 0.8 }, { x: r * 1.02, y: -r * 0.05 }, { x: r * 0.7, y: -r * 0.5 }, { x: -r * 0.7, y: -r * 0.5 }], false);
  if (L.toque) { // the baker's white cap, puffed
    vol(ctx, () => blobPath(ctx, [{ x: -r * 0.85, y: -r * 0.55 }, { x: -r * 1.05, y: -r * 1.35 }, { x: -r * 0.4, y: -r * 1.75 }, { x: r * 0.3, y: -r * 1.8 }, { x: r * 1.05, y: -r * 1.4 }, { x: r * 0.85, y: -r * 0.55 }]), P.white, r * 0.2, 'rgba(40,60,120,0.15)');
    ctx.fillStyle = '#e8e2d4'; ctx.fillRect(-r * 0.9, -r * 0.75, r * 1.8, r * 0.25);
  }
  if (L.cap) { // Tio Beto's green cap, brim forward
    vol(ctx, () => { ctx.beginPath(); ctx.ellipse(0, -r * 0.5, r * 1.02, r * 0.68, 0, Math.PI, 0); ctx.closePath(); }, L.cap, r * 0.15);
    ctx.fillStyle = P.greenDeep; ctx.beginPath(); ctx.ellipse(r * 0.85, -r * 0.52, r * 0.6, r * 0.13, 0.05, 0, 7); ctx.fill();
    ctx.fillStyle = P.yellow; ctx.beginPath(); ctx.arc(0, -r * 0.85, r * 0.12, 0, 7); ctx.fill();
  }
  // face: almond eyes, a curving nose, full lips
  const eY = r * 0.12 + fy, eX = r * (kid ? 0.4 : 0.37), ew = r * (kid ? 0.2 : 0.15), eh = r * (kid ? 0.16 : 0.12);
  const bl = blinkAmt(t, seed);
  for (const s of [-1, 1]) {
    const ex = s * eX + fx;
    if (R.eyesHappy || bl > 0.65) {
      ctx.strokeStyle = P.black; ctx.lineWidth = Math.max(2.4, r * 0.08); ctx.lineCap = 'round'; ctx.beginPath();
      if (R.eyesHappy) ctx.arc(ex, eY + eh * 0.5, ew * 0.85, Math.PI * 1.15, Math.PI * 1.85); else { ctx.moveTo(ex - ew, eY); ctx.quadraticCurveTo(ex, eY + eh * 0.5, ex + ew, eY); }
      ctx.stroke();
    } else {
      const h = eh * (1 - bl);
      ctx.fillStyle = P.white; ctx.beginPath(); ctx.ellipse(ex, eY, ew, h, 0, 0, 7); ctx.fill();
      ctx.fillStyle = P.black; ctx.beginPath(); ctx.ellipse(ex + R.gazeX * ew * 0.35, eY + R.gazeY * h * 0.3, ew * 0.58, h * 0.9, 0, 0, 7); ctx.fill();
      ctx.fillStyle = P.white; ctx.beginPath(); ctx.arc(ex + R.gazeX * ew * 0.35 + ew * 0.22, eY - h * 0.3, ew * 0.2, 0, 7); ctx.fill();
      if (L.lashes) { ctx.strokeStyle = P.black; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(ex, eY, ew, h, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); }
    }
    const by = eY - eh - r * 0.14 - R.brows * r * 0.05, tilt = R.mood === 'sad' ? -s * 0.35 : -0.06 * s;
    ctx.strokeStyle = L.hairStyle === 'bunGrey' || who === 'seujorge' ? '#8d8478' : '#2a1a14'; ctx.lineWidth = Math.max(3, r * 0.09); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ex - ew, by + Math.sin(tilt) * ew); ctx.quadraticCurveTo(ex, by - r * 0.05, ex + ew, by - Math.sin(tilt) * ew); ctx.stroke();
    ctx.fillStyle = 'rgba(240,106,140,0.35)'; ctx.beginPath(); ctx.ellipse(s * r * 0.62 + fx, r * 0.5 + fy, r * 0.17, r * 0.11, 0, 0, 7); ctx.fill();
  }
  if (L.glasses) { ctx.strokeStyle = P.red; ctx.lineWidth = Math.max(2.5, r * 0.07); for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * eX + fx, eY, ew * 1.55, eh * 1.8, 0, 0, 7); ctx.stroke(); } }
  // nose: one swelling curve
  ctx.strokeStyle = 'rgba(70,30,15,0.55)'; ctx.lineWidth = Math.max(2.4, r * 0.07); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(fx * 1.15 - r * 0.02, r * 0.18 + fy); ctx.quadraticCurveTo(fx * 1.25 + r * 0.14, r * 0.38 + fy, fx * 1.15 - r * 0.04, r * 0.42 + fy); ctx.stroke();
  const mY = r * (L.moustache ? 0.7 : 0.64) + fy, o = mouthOpen(talk);
  if (L.moustache) { ctx.fillStyle = who === 'seujorge' ? '#a39a8c' : '#24160f'; ctx.beginPath(); ctx.ellipse(fx - r * 0.14, mY - r * 0.1, r * 0.2, r * 0.08, 0.2, 0, 7); ctx.ellipse(fx + r * 0.14, mY - r * 0.1, r * 0.2, r * 0.08, -0.2, 0, 7); ctx.fill(); }
  if (o > 0.02) {
    ctx.fillStyle = '#5a1620'; ctx.beginPath(); ctx.ellipse(fx, mY + r * 0.05, r * (0.2 + 0.03 * o), r * (0.06 + 0.22 * o), 0, 0, 7); ctx.fill();
    ctx.fillStyle = P.white; ctx.fillRect(fx - r * 0.13, mY + r * 0.05 - r * (0.06 + 0.22 * o) + 1, r * 0.26, r * 0.06);
  } else {
    ctx.fillStyle = '#b5434e';
    const c = R.mood === 'sad' ? -0.12 : (R.mood === 'happy' ? 0.2 : 0.12);
    ctx.beginPath(); ctx.moveTo(fx - r * 0.24, mY); ctx.quadraticCurveTo(fx, mY + c * r * 1.6, fx + r * 0.24, mY); ctx.quadraticCurveTo(fx, mY + c * r * 0.6 - r * 0.04, fx - r * 0.24, mY); ctx.fill();
  }
  ctx.restore();
}

export function drawPerson(ctx, who, { x = 0, y = 0, scale = 1, t = 0, talk = 0, pose = 'stand', facing = 1 } = {}) {
  if (!people[who]) return;
  begin(ctx, { x, y, scale, facing });
  try { drawHuman(ctx, who, t, talk, pose); } finally { ctx.restore(); }
}
