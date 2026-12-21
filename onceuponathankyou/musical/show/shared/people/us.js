// us.js: the United States family (Hudson Valley farmhouse), in the American folk-art QUILT style:
// flat patchwork shapes with dashed stitch outlines, gingham, plaid flannel, denim, barn red, mustard, cream.
// drawPerson(ctx, who, {x, y, scale, t, talk, pose, facing}) draws with the feet at (x, y).
import { rig, layout, limbPath, blinkAmt, hash, lerpP, alongLeg, blobPath, roundPoly, mouthOpen, begin, dir } from './pose.js';

export const palette = {
  barnRed: '#a8322d', mustard: '#d9a23a', denim: '#3e5f8a', denimDark: '#2d4566', cream: '#f3e6c8',
  thread: '#fff4dc', ink: '#3a2418', skin: '#f1c9a5', skinShade: '#e3ad86', cheek: '#e58a7a',
  hairWhite: '#ece6da', hairAuburn: '#8f3f22', hairBrown: '#6b4428', tweed: '#7a5536', rust: '#b5512c',
  sage: '#7f9a6a', gold: '#d8a64a', porch: '#ffd27a', night: '#24304a',
};

export const people = {
  walt:   { name: 'Grandpa Walt', age: 74, kid: false, H: 405, role: 'grandfather, kept the orchard' },
  maisie: { name: 'Maisie', age: 8, kid: true, H: 262, role: 'never without her plush giraffe' },
  luke:   { name: 'Luke', age: 10, kid: true, H: 288, role: 'older brother, headphones' },
  mom:    { name: 'Mom (Sarah)', age: 41, kid: false, H: 420, role: 'mother' },
  june:   { name: 'Grandma June', age: 72, kid: false, H: 380, role: 'seen only in memory, in warm light', memory: true },
  biscuit:{ name: 'Biscuit', age: 6, kid: false, H: 150, role: 'the golden retriever', animal: true },
};

// ---------- patterns (cached per context; drawn in local units so they scale with the character) ----------
const patCache = new WeakMap();
function mkCanvas(w, h) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
}
function pattern(ctx, key) {
  let m = patCache.get(ctx); if (!m) { m = {}; patCache.set(ctx, m); }
  if (m[key]) return m[key];
  const S = 16, c = mkCanvas(S, S), g = c.getContext('2d');
  const P = palette;
  if (key === 'ginghamRed' || key === 'ginghamBlue') {
    const col = key === 'ginghamRed' ? P.barnRed : P.denim;
    g.fillStyle = P.cream; g.fillRect(0, 0, S, S);
    g.globalAlpha = 0.55; g.fillStyle = col; g.fillRect(0, 0, S / 2, S); g.fillRect(0, 0, S, S / 2);
    g.globalAlpha = 0.45; g.fillRect(0, 0, S / 2, S / 2);
  } else if (key === 'plaid') {
    g.fillStyle = '#b8352f'; g.fillRect(0, 0, S, S);
    g.fillStyle = 'rgba(40,50,90,0.6)'; g.fillRect(0, 5, S, 5); g.fillRect(5, 0, 5, S);
    g.fillStyle = 'rgba(255,240,210,0.5)'; g.fillRect(0, 13, S, 1); g.fillRect(13, 0, 1, S);
  } else if (key === 'denim' || key === 'denimDark') {
    g.fillStyle = key === 'denim' ? P.denim : P.denimDark; g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(255,255,255,0.13)'; g.lineWidth = 1.2;
    for (let i = -S; i < S * 2; i += 4) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + S, S); g.stroke(); }
  } else if (key === 'tweed') {
    g.fillStyle = P.tweed; g.fillRect(0, 0, S, S);
    g.fillStyle = 'rgba(240,220,180,0.28)';
    for (let i = 0; i < 14; i++) { const a = hash('tw' + i), b = hash('tx' + i); g.fillRect(a * S, b * S, 1.4, 1.4); }
    g.strokeStyle = 'rgba(60,35,20,0.35)'; g.lineWidth = 1;
    for (let i = 0; i < S; i += 4) { g.beginPath(); g.moveTo(0, i); g.lineTo(S / 2, i + 2); g.lineTo(S, i); g.stroke(); }
  } else if (key === 'knitMustard' || key === 'knitRust' || key === 'knitCream') {
    const base = { knitMustard: P.mustard, knitRust: P.rust, knitCream: P.cream }[key];
    g.fillStyle = base; g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 1.2;
    for (let x = 0; x < S; x += 4) for (let y = 0; y < S; y += 4) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 3); g.lineTo(x + 4, y); g.stroke(); }
  } else if (key === 'calico') { // tiny flowers for June's apron
    g.fillStyle = '#e9d6ae'; g.fillRect(0, 0, S, S);
    g.fillStyle = 'rgba(168,50,45,0.7)';
    [[3, 3], [11, 9], [6, 13]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill(); });
    g.fillStyle = 'rgba(127,154,106,0.8)'; g.fillRect(12, 2, 2, 1.5); g.fillRect(2, 9, 2, 1.5);
  }
  m[key] = ctx.createPattern(c, 'repeat');
  return m[key];
}
const fillOf = (ctx, f) => (typeof f === 'string' && f.startsWith('#') || f.startsWith?.('rgb')) ? f : pattern(ctx, f);

// One quilt patch: fill, a thin seam, and a dashed running stitch just inside the edge.
function patch(ctx, build, fill, { stitch = palette.thread, inner = null, cx = 0, cy = 0, k = 0.86, seam = true } = {}) {
  build(); ctx.fillStyle = fillOf(ctx, fill); ctx.fill();
  if (seam) { ctx.strokeStyle = 'rgba(58,36,24,0.55)'; ctx.lineWidth = 1.4; ctx.stroke(); }
  if (!stitch) return;
  ctx.save();
  if (inner) inner();
  else { ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-cx, -cy); build(); }
  ctx.setLineDash([4, 3.4]); ctx.lineWidth = 1.5; ctx.strokeStyle = stitch; ctx.globalAlpha = 0.85; ctx.stroke();
  ctx.restore();
}
function limbPatch(ctx, pts, w, fill, stitch = palette.thread) {
  const inset = Array.isArray(w) ? w.map(v => Math.max(1, v - 7)) : Math.max(1, w - 7);
  patch(ctx, () => limbPath(ctx, pts, w), fill, { stitch, inner: () => limbPath(ctx, pts, inset) });
}
function circlePatch(ctx, x, y, rx, ry, fill, stitch = palette.thread, rot = 0) {
  patch(ctx, () => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); }, fill,
    { stitch, inner: () => { ctx.beginPath(); ctx.ellipse(x, y, Math.max(1, rx - 4), Math.max(1, ry - 4), rot, 0, Math.PI * 2); } });
}

// ---------- body specs ----------
const SPECS = {
  walt:   { head: 0.1, leg: 0.43, shW: 0.25, hipW: 0.12, arm: 0.31, neck: 0.02 },
  mom:    { head: 0.098, leg: 0.46, shW: 0.21, hipW: 0.11, arm: 0.31, neck: 0.025 },
  june:   { head: 0.104, leg: 0.42, shW: 0.23, hipW: 0.13, arm: 0.3, neck: 0.018 },
  maisie: { head: 0.135, leg: 0.38, shW: 0.22, hipW: 0.12, arm: 0.3, neck: 0.02 },
  luke:   { head: 0.125, leg: 0.42, shW: 0.23, hipW: 0.12, arm: 0.31, neck: 0.022 },
};

const LOOKS = {
  walt: { skin: '#f0c6a2', pants: 'denimDark', shoes: '#5a3a24', top: 'tweed', vest: 'knitMustard', sleeve: 'tweed',
    hair: palette.hairWhite, hairStyle: 'bald', beard: true, brows: '#d8d2c6', topLen: 1.05 },
  mom: { skin: '#f3cfae', pants: 'denim', shoes: '#6b3a26', top: 'knitRust', sleeve: 'knitRust',
    hair: palette.hairAuburn, hairStyle: 'long', brows: '#6f2f18', topLen: 1.08, lashes: true },
  june: { skin: '#f2cdb0', skirt: 'ginghamRed', shoes: '#6b4a30', top: 'knitCream', sleeve: 'knitCream', apron: 'calico',
    hair: '#f2eee6', hairStyle: 'curls', brows: '#cfc6b8', topLen: 1, lashes: true, glasses: true },
  maisie: { skin: '#f5d2b2', pants: 'denim', shoes: palette.barnRed, top: palette.barnRed, sleeve: palette.barnRed,
    scarf: palette.rust, hair: palette.hairBrown, hairStyle: 'braids', hat: 'beanie', brows: '#5a3820', lashes: true },
  luke: { skin: '#f2c9a6', pants: 'denim', shoes: '#ebe3d3', top: 'plaid', sleeve: 'plaid',
    hair: '#5e3c22', hairStyle: 'boy', brows: '#4a2c18', headphones: true },
};

// ---------- the human puppet ----------
function drawHuman(ctx, who, t, talk, pose) {
  const P = palette, L = LOOKS[who], seed = hash(who), meta = people[who];
  const spec = { ...SPECS[who], H: meta.H };
  const R = rig(pose, t, seed, { kid: meta.kid });
  if (who === 'walt' && !R.sit && !R.kneel) R.lean += 0.02; // a gentle old-man stoop
  const J = layout(spec, R);
  const r = J.r, H = J.H;

  if (meta.memory) { // June glows in warm memory light
    const g = ctx.createRadialGradient(J.head.x, J.head.y + H * 0.25, 10, J.head.x, J.head.y + H * 0.25, H * 0.75);
    g.addColorStop(0, 'rgba(255,214,140,0.55)'); g.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = g; ctx.fillRect(-H, -H * 1.3, H * 2, H * 1.5);
  }
  // ground shadow
  ctx.fillStyle = 'rgba(40,25,15,0.18)'; ctx.beginPath(); ctx.ellipse(J.hip.x, 2, H * 0.14, H * 0.018, 0, 0, 7); ctx.fill();

  // hair behind the body
  if (L.hairStyle === 'long') {
    const hb = J.head;
    patch(ctx, () => blobPath(ctx, [
      { x: hb.x - r * 1.05, y: hb.y - r * 0.3 }, { x: hb.x - r * 1.2, y: hb.y + r * 1.4 }, { x: hb.x - r * 0.9, y: hb.y + r * 2.6 },
      { x: hb.x + r * 0.9, y: hb.y + r * 2.6 }, { x: hb.x + r * 1.2, y: hb.y + r * 1.4 }, { x: hb.x + r * 1.05, y: hb.y - r * 0.3 },
      { x: hb.x, y: hb.y - r * 1.2 }]), L.hair, { cx: hb.x, cy: hb.y + r, k: 0.88 });
  }
  if (L.hairStyle === 'braids') {
    for (const s of [-1, 1]) {
      const b0 = { x: J.head.x + s * r * 0.82, y: J.head.y + r * 0.3 };
      const sw = 0.08 * Math.sin(t * 1.7 + s);
      const pts = [b0, { x: b0.x + s * r * 0.12 + sw * r, y: b0.y + r * 0.6 }, { x: b0.x + s * r * 0.1 + sw * r * 2, y: b0.y + r * 1.15 }];
      limbPatch(ctx, pts, [r * 0.34, r * 0.3, r * 0.26], L.hair);
      circlePatch(ctx, pts[2].x, pts[2].y + r * 0.1, r * 0.14, r * 0.1, P.mustard, null);
    }
  }

  // legs
  const legW = H * (meta.kid ? 0.08 : 0.07);
  for (const [h, k, f] of [[J.hipL, J.kneeL, J.footL], [J.hipR, J.kneeR, J.footR]]) {
    if (L.skirt) limbPatch(ctx, [h, k, f], [legW * 0.6, legW * 0.5, legW * 0.45], '#e9c9a8', null);
    else limbPatch(ctx, [h, k, f], [legW * 1.05, legW * 0.92, legW * 0.85], L.pants);
    const sd = dir(R.kneel && f === J.footL ? -1.57 : 0); // shoe points forward (+x)
    circlePatch(ctx, f.x + H * 0.022, f.y - H * 0.012, H * 0.042, H * 0.022, L.shoes, P.thread, sd.x * 0);
  }

  // torso
  const topLen = L.topLen ?? 1;
  const hemY = (a, b) => lerpP(a, b, topLen);
  const tL = hemY(J.shL, { x: J.hipL.x - H * 0.012, y: J.hipL.y }), tR = hemY(J.shR, { x: J.hipR.x + H * 0.012, y: J.hipR.y });
  const torso = () => roundPoly(ctx, [
    { x: J.shL.x - H * 0.02, y: J.shL.y - H * 0.005 }, { x: J.shR.x + H * 0.02, y: J.shR.y - H * 0.005 },
    { x: tR.x + H * 0.02, y: tR.y }, { x: tL.x - H * 0.02, y: tL.y }], [H * 0.04, H * 0.04, H * 0.015, H * 0.015]);
  const tc = lerpP(J.shC, J.hip, 0.5);
  if (L.skirt) { // June: gingham skirt to mid-shin
    const pl = alongLeg(J.hipL, J.kneeL, J.footL, 0.78), pr = alongLeg(J.hipR, J.kneeR, J.footR, 0.78);
    patch(ctx, () => blobPath(ctx, [{ x: J.hipL.x - H * 0.03, y: J.hip.y - H * 0.04 }, { x: J.hipR.x + H * 0.03, y: J.hip.y - H * 0.04 },
      { x: pr.x + H * 0.06, y: pr.y }, { x: (pl.x + pr.x) / 2, y: (pl.y + pr.y) / 2 + H * 0.01 }, { x: pl.x - H * 0.06, y: pl.y }]),
    L.skirt, { cx: J.hip.x, cy: (J.hip.y + pl.y) / 2, k: 0.85 });
  }
  patch(ctx, torso, L.top, { cx: tc.x, cy: tc.y, k: 0.84 });
  if (L.vest) { // Walt's mustard vest showing inside the open tweed jacket
    const v = () => { ctx.beginPath(); ctx.moveTo(J.shC.x - H * 0.035, J.shC.y + H * 0.005); ctx.lineTo(J.shC.x + H * 0.035, J.shC.y + H * 0.005);
      ctx.lineTo(tc.x + H * 0.04, J.hip.y - H * 0.01); ctx.lineTo(tc.x, J.hip.y + H * 0.01); ctx.lineTo(tc.x - H * 0.04, J.hip.y - H * 0.01); ctx.closePath(); };
    patch(ctx, v, L.vest, { cx: tc.x, cy: tc.y + H * 0.02, k: 0.8 });
    for (let i = 0; i < 3; i++) { ctx.fillStyle = P.ink; ctx.beginPath(); ctx.arc(lerpP(J.shC, J.hip, 0.3 + i * 0.2).x + 1, lerpP(J.shC, J.hip, 0.3 + i * 0.2).y, 2.2, 0, 7); ctx.fill(); }
  }
  if (L.apron) {
    const a = () => roundPoly(ctx, [{ x: J.hip.x - H * 0.07, y: J.hip.y - H * 0.03 }, { x: J.hip.x + H * 0.07, y: J.hip.y - H * 0.03 },
      { x: J.hip.x + H * 0.085, y: J.hip.y + H * 0.2 }, { x: J.hip.x - H * 0.085, y: J.hip.y + H * 0.2 }], H * 0.02);
    patch(ctx, a, L.apron, { cx: J.hip.x, cy: J.hip.y + H * 0.08, k: 0.85 });
    limbPatch(ctx, [{ x: J.hip.x - H * 0.1, y: J.hip.y - H * 0.035 }, { x: J.hip.x + H * 0.1, y: J.hip.y - H * 0.035 }], H * 0.025, palette.barnRed, null);
  }
  if (who === 'luke') { // flannel buttons + headphones resting round his neck
    ctx.strokeStyle = 'rgba(40,20,10,0.4)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(J.shC.x, J.shC.y + 4); ctx.lineTo(J.hip.x, J.hip.y - 6); ctx.stroke();
  }

  // neck + head
  ctx.fillStyle = L.skin; ctx.beginPath(); ctx.ellipse(J.neckTop.x, J.neckTop.y + 2, r * 0.32, r * 0.42, 0, 0, 7); ctx.fill();
  if (L.scarf) { // Maisie's knitted rust scarf with a hanging end
    limbPatch(ctx, [{ x: J.shC.x - r * 0.6, y: J.shC.y - r * 0.05 }, { x: J.shC.x + r * 0.6, y: J.shC.y - r * 0.05 }], r * 0.42, 'knitRust');
    const sw = 0.1 * Math.sin(t * 2 + 1);
    limbPatch(ctx, [{ x: J.shC.x + r * 0.35, y: J.shC.y }, { x: J.shC.x + r * (0.42 + sw), y: J.shC.y + r * 1.1 }], r * 0.32, 'knitRust');
  }
  if (L.headphones) {
    ctx.strokeStyle = '#2b2b33'; ctx.lineWidth = r * 0.14; ctx.beginPath();
    ctx.ellipse(J.shC.x, J.shC.y - r * 0.05, r * 0.62, r * 0.3, 0, 0.05, Math.PI - 0.05); ctx.stroke();
    for (const s of [-1, 1]) circlePatch(ctx, J.shC.x + s * r * 0.62, J.shC.y - r * 0.08, r * 0.22, r * 0.26, '#3a3d4a', '#9fb6d6');
  }
  drawHead(ctx, who, L, J, R, t, talk, seed);

  // arms (sleeves + mitten hands)
  const armW = H * (meta.kid ? 0.068 : 0.056);
  for (const [s, e, h] of [[J.shL, J.elL, J.handL], [J.shR, J.elR, J.handR]]) {
    limbPatch(ctx, [s, e, h], [armW * 1.1, armW * 0.95, armW * 0.85], L.sleeve);
    circlePatch(ctx, h.x, h.y, armW * 0.55, armW * 0.55, L.skin, null);
  }
  if (who === 'maisie') drawPlushGiraffe(ctx, R.pose === 'hug' ? { x: J.shC.x, y: lerpP(J.shC, J.hip, 0.4).y } : J.handL, r, t, R.pose === 'hug');
  if (L.headphones) { /* nothing more */ }
}

function drawHead(ctx, who, L, J, R, t, talk, seed) {
  const P = palette, r = J.r;
  ctx.save(); ctx.translate(J.head.x, J.head.y); ctx.rotate(J.headAngle);
  const fx = R.faceX * r * 0.55, fy = R.faceY * r * 0.55;
  // ears
  for (const s of [-1, 1]) circlePatch(ctx, s * r * 0.96 + fx * 0.3, r * 0.12, r * 0.2, r * 0.26, L.skin, null);
  // face patch
  circlePatch(ctx, 0, 0, r, r * 1.02, L.skin, 'rgba(255,240,220,0.9)');
  // hair
  const H = L.hair;
  if (L.hairStyle === 'bald') { // white tufts over the ears, a few wisps on top
    for (const s of [-1, 1]) patch(ctx, () => blobPath(ctx, [{ x: s * r * 0.55, y: -r * 0.55 }, { x: s * r * 1.08, y: -r * 0.2 },
      { x: s * r * 1.05, y: r * 0.35 }, { x: s * r * 0.82, y: r * 0.05 }]), H, { cx: s * r * 0.85, cy: -r * 0.1, k: 0.7 });
    ctx.strokeStyle = H; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-r * 0.2, -r * 0.95); ctx.quadraticCurveTo(0, -r * 1.12, r * 0.25, -r * 0.94); ctx.stroke();
  } else if (L.hairStyle === 'long') {
    patch(ctx, () => blobPath(ctx, [{ x: -r * 1.08, y: r * 0.25 }, { x: -r * 1.05, y: -r * 0.8 }, { x: 0, y: -r * 1.22 },
      { x: r * 1.05, y: -r * 0.8 }, { x: r * 1.08, y: r * 0.25 }, { x: r * 0.7, y: -r * 0.55 }, { x: -r * 0.2, y: -r * 0.6 }]), H, { cx: 0, cy: -r * 0.6, k: 0.8 });
  } else if (L.hairStyle === 'curls') {
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (1.05 + i * 0.112);
      circlePatch(ctx, Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.85 - r * 0.05, r * 0.32, r * 0.3, H, 'rgba(180,170,150,0.9)');
    }
  } else if (L.hairStyle === 'boy') {
    patch(ctx, () => blobPath(ctx, [{ x: -r * 1.02, y: -r * 0.05 }, { x: -r * 1.0, y: -r * 0.85 }, { x: -r * 0.2, y: -r * 1.25 },
      { x: r * 0.8, y: -r * 1.0 }, { x: r * 1.05, y: -r * 0.2 }, { x: r * 0.6, y: -r * 0.55 }, { x: r * 0.1, y: -r * 0.45 }, { x: -r * 0.5, y: -r * 0.62 }]),
    H, { cx: 0, cy: -r * 0.65, k: 0.78 });
  } else if (L.hairStyle === 'braids') {
    patch(ctx, () => blobPath(ctx, [{ x: -r * 1.02, y: r * 0.3 }, { x: -r * 0.95, y: -r * 0.6 }, { x: r * 0.95, y: -r * 0.6 },
      { x: r * 1.02, y: r * 0.3 }, { x: r * 0.7, y: -r * 0.25 }, { x: -r * 0.7, y: -r * 0.25 }]), H, { cx: 0, cy: -r * 0.3, k: 0.8 });
  }
  if (L.hat === 'beanie') { // mustard knit beanie with a bobbing pompom
    patch(ctx, () => { ctx.beginPath(); ctx.ellipse(0, -r * 0.42, r * 1.03, r * 0.78, 0, Math.PI, 0); ctx.lineTo(r * 1.03, -r * 0.35); ctx.lineTo(-r * 1.03, -r * 0.35); ctx.closePath(); },
      'knitMustard', { cx: 0, cy: -r * 0.7, k: 0.82 });
    limbPatch(ctx, [{ x: -r * 0.98, y: -r * 0.36 }, { x: r * 0.98, y: -r * 0.36 }], r * 0.3, '#c98f2c');
    const pb = Math.sin(t * 2.6 + 1) * r * 0.06;
    circlePatch(ctx, pb, -r * 1.27, r * 0.26, r * 0.24, P.cream, '#c9b48a');
  }

  // face features (small 3/4 shift toward facing)
  const kid = people[who].kid;
  const eY = r * 0.12 + fy, eX = r * (kid ? 0.38 : 0.36), es = r * (kid ? 0.15 : 0.11);
  const bl = blinkAmt(t, seed);
  const gx = R.gazeX * es * 0.3, gy = R.gazeY * es * 0.3;
  for (const s of [-1, 1]) {
    const ex = s * eX + fx;
    if (R.eyesHappy || bl > 0.7) { // closed: a little stitched arc
      ctx.strokeStyle = P.ink; ctx.lineWidth = Math.max(2, r * 0.07); ctx.lineCap = 'round';
      ctx.beginPath(); if (R.eyesHappy) ctx.arc(ex, eY + es * 0.4, es * 0.85, Math.PI * 1.15, Math.PI * 1.85); else { ctx.moveTo(ex - es, eY); ctx.lineTo(ex + es, eY); } ctx.stroke();
    } else { // button eyes
      const h = es * (1 - bl);
      ctx.fillStyle = P.ink; ctx.beginPath(); ctx.ellipse(ex + gx, eY + gy, es * 0.82, h, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + gx + es * 0.28, eY + gy - h * 0.35, es * 0.26, 0, 7); ctx.fill();
    }
    if (L.lashes && !R.eyesHappy && bl < 0.7) { ctx.strokeStyle = P.ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(ex + s * es * 0.7, eY - es * 0.6); ctx.lineTo(ex + s * es * 1.15, eY - es * 0.95); ctx.stroke(); }
    // brows
    const by = eY - es * 2.0 - R.brows * r * 0.05;
    const tilt = R.mood === 'sad' ? -s * 0.35 : -0.07 * s;
    ctx.strokeStyle = L.brows; ctx.lineWidth = Math.max(2.5, r * (L.beard ? 0.1 : 0.07)); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ex - es * 1.1, by + Math.sin(tilt) * es * 1.1); ctx.lineTo(ex + es * 1.1, by - Math.sin(tilt) * es * 1.1); ctx.stroke();
    // rosy cheeks (quilt circles)
    ctx.fillStyle = 'rgba(229,128,110,0.45)'; ctx.beginPath(); ctx.arc(s * r * 0.58 + fx, r * 0.45 + fy, r * 0.17, 0, 7); ctx.fill();
  }
  if (L.glasses) { ctx.strokeStyle = '#8a6a40'; ctx.lineWidth = 2; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * eX + fx, eY, es * 1.7, 0, 7); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-eX + es * 1.7 + fx, eY); ctx.lineTo(eX - es * 1.7 + fx, eY); ctx.stroke(); }
  // nose
  ctx.fillStyle = 'rgba(200,120,90,0.55)'; ctx.beginPath(); ctx.ellipse(fx * 1.2, r * 0.33 + fy, r * 0.1, r * 0.08, 0, 0, 7); ctx.fill();
  // beard (Walt): short white quilted beard with mustache
  const mY = r * 0.6 + fy;
  if (L.beard) {
    patch(ctx, () => blobPath(ctx, [{ x: -r * 0.85 + fx * 0.5, y: r * 0.2 }, { x: -r * 0.6 + fx, y: r * 0.95 }, { x: fx, y: r * 1.22 },
      { x: r * 0.6 + fx, y: r * 0.95 }, { x: r * 0.85 + fx * 0.5, y: r * 0.2 }, { x: r * 0.45 + fx, y: r * 0.62 }, { x: -r * 0.45 + fx, y: r * 0.62 }]),
    L.hair, { cx: fx, cy: r * 0.8, k: 0.75, stitch: '#bfb6a6' });
  }
  // mouth: open only while talking
  const o = mouthOpen(talk);
  if (o > 0.02) {
    ctx.fillStyle = '#6e2420'; ctx.beginPath(); ctx.ellipse(fx, mY + r * 0.02, r * (0.17 + 0.03 * o), r * (0.05 + 0.2 * o), 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#e07a74'; ctx.beginPath(); ctx.ellipse(fx, mY + r * (0.06 + 0.14 * o), r * 0.1, r * 0.05 * o, 0, 0, 7); ctx.fill();
  } else {
    ctx.strokeStyle = L.beard ? '#8a4a3a' : '#9b3b30'; ctx.lineWidth = Math.max(2, r * 0.07); ctx.lineCap = 'round'; ctx.beginPath();
    const c = R.mood === 'sad' ? -1 : (R.mood === 'happy' ? 1.4 : 0.8);
    ctx.moveTo(fx - r * 0.2, mY); ctx.quadraticCurveTo(fx, mY + c * r * 0.14, fx + r * 0.2, mY); ctx.stroke();
  }
  if (L.beard) { // mustache over the mouth
    patch(ctx, () => blobPath(ctx, [{ x: fx - r * 0.42, y: mY - r * 0.02 }, { x: fx, y: mY - r * 0.22 }, { x: fx + r * 0.42, y: mY - r * 0.02 }, { x: fx, y: mY - r * 0.08 }]), L.hair, { stitch: null });
  }
  ctx.restore();
}

// Maisie's plush giraffe (Grandma's gift): a small quilted yellow giraffe with brown patches.
function drawPlushGiraffe(ctx, at, r, t, hugged) {
  const P = palette, s = r * 0.95;
  ctx.save(); ctx.translate(at.x + (hugged ? 0 : s * 0.15), at.y + (hugged ? 0 : s * 0.35));
  ctx.rotate(hugged ? -0.15 : 0.12 * Math.sin(t * 1.8));
  circlePatch(ctx, 0, s * 0.35, s * 0.42, s * 0.5, '#f2c94c', '#fff3c4');                // body
  limbPatch(ctx, [{ x: s * 0.1, y: 0 }, { x: s * 0.2, y: -s * 0.75 }], s * 0.26, '#f2c94c', '#fff3c4'); // neck
  circlePatch(ctx, s * 0.3, -s * 0.9, s * 0.27, s * 0.22, '#f2c94c', '#fff3c4');           // head
  for (const [x, y] of [[-s * 0.15, s * 0.2], [s * 0.18, s * 0.5], [s * 0.12, -s * 0.4]]) { ctx.fillStyle = '#a0612e'; ctx.beginPath(); ctx.arc(x, y, s * 0.09, 0, 7); ctx.fill(); }
  ctx.strokeStyle = '#a0612e'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (const x of [0.22, 0.38]) { ctx.beginPath(); ctx.moveTo(s * x, -s * 1.05); ctx.lineTo(s * x, -s * 1.22); ctx.stroke(); }
  ctx.fillStyle = P.ink; ctx.beginPath(); ctx.arc(s * 0.38, -s * 0.93, 2.2, 0, 7); ctx.fill();
  ctx.restore();
}

// ---------- Biscuit, the golden retriever (side view, faces +x) ----------
function drawDog(ctx, t, talk, pose) {
  const P = palette, seed = 0.37, U = 150;
  const gold = '#d99a45', goldDark = '#b5772d', light = '#f0c47c';
  let rear = { x: -U * 0.3, y: -U * 0.5 }, chest = { x: U * 0.27, y: -U * 0.53 };
  let headUp = 0, headDown = 0, wag = Math.sin(t * 5) * 0.35, tailLift = 0.25, bounce = 0, earDrop = 0, tongue = false, eyesShut = false;
  let mode = 'stand', step = [0, 0, 0, 0], raise = 0; // step: far-front, far-back, near-front, near-back swing angles
  const ph = t * Math.PI * 2 * 1.3;
  switch (pose) {
    case 'walk': step = [Math.sin(ph + Math.PI), Math.sin(ph), Math.sin(ph), Math.sin(ph + Math.PI)].map(v => v * 0.45); bounce = 3 * Math.abs(Math.cos(ph)); wag = Math.sin(t * 7) * 0.4; break;
    case 'sit': mode = 'sit'; rear = { x: -U * 0.16, y: -U * 0.2 }; chest = { x: U * 0.17, y: -U * 0.56 }; headUp = 0.15; break;
    case 'kneel': mode = 'lie'; rear = { x: -U * 0.3, y: -U * 0.17 }; chest = { x: U * 0.2, y: -U * 0.2 }; headDown = 0.25; wag = Math.sin(t * 2.4) * 0.25; tailLift = -0.5; break;
    case 'happy': bounce = 12 * Math.abs(Math.sin(t * Math.PI * 2.2)); wag = Math.sin(t * 14) * 0.6; tongue = true; headUp = 0.25; tailLift = 0.7; break;
    case 'sad': mode = 'lie'; rear = { x: -U * 0.3, y: -U * 0.17 }; chest = { x: U * 0.2, y: -U * 0.2 }; headDown = 0.6; earDrop = 1; wag = Math.sin(t * 1.2) * 0.06; tailLift = -0.7; break;
    case 'lookUp': mode = 'sit'; rear = { x: -U * 0.16, y: -U * 0.2 }; chest = { x: U * 0.17, y: -U * 0.56 }; headUp = 0.9; wag = Math.sin(t * 3.5) * 0.3; break;
    case 'sing': mode = 'sit'; rear = { x: -U * 0.16, y: -U * 0.2 }; chest = { x: U * 0.17, y: -U * 0.56 }; headUp = 1.25; wag = Math.sin(t * 3) * 0.2; break;
    case 'hug': headDown = 0.2; wag = Math.sin(t * 10) * 0.55; tongue = true; eyesShut = true; break;
    case 'point': raise = 1; tailLift = 1.1; wag = 0.03 * Math.sin(t * 2); break;
    default: break;
  }
  const br = 1 + 0.025 * Math.sin(t * 2.6);
  ctx.fillStyle = 'rgba(40,25,15,0.18)'; ctx.beginPath(); ctx.ellipse(0, 2, U * 0.55, U * 0.05, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(0, -bounce);
  const legW = U * 0.11;
  const paw = (p, col) => circlePatch(ctx, p.x + legW * 0.3, p.y - legW * 0.3, legW * 0.62, legW * 0.42, col, null);
  const leg = (top, a, back, col, lift = 0) => {
    const foot = { x: top.x + Math.sin(a) * U * 0.32 + lift * U * 0.12, y: -Math.max(0, Math.sin(a)) * U * 0.06 - lift * U * 0.17 };
    const knee = { x: (top.x + foot.x) / 2 + (back ? -U * 0.06 : U * 0.01) + lift * U * 0.1, y: (top.y + foot.y) / 2 };
    limbPatch(ctx, [top, knee, foot], [legW * 1.3, legW, legW * 0.85], col);
    paw(foot, col === gold ? light : goldDark);
  };
  const haunch = col => { circlePatch(ctx, rear.x + U * 0.03, rear.y + U * 0.02, U * 0.17, U * 0.15, col, '#fbe0a6'); paw({ x: rear.x + U * 0.17, y: 0 }, col === gold ? light : goldDark); };
  const frontLeg = (dx, a, col, lift) => mode === 'lie'
    ? (limbPatch(ctx, [{ x: chest.x + dx, y: chest.y + U * 0.05 }, { x: chest.x + dx + U * 0.32, y: -U * 0.05 }], legW, col), paw({ x: chest.x + dx + U * 0.32, y: -U * 0.0 }, col === gold ? light : goldDark))
    : leg({ x: chest.x + dx, y: chest.y + U * 0.06 }, a, false, col, lift);
  // far legs
  if (mode === 'stand') leg({ x: rear.x + U * 0.04, y: rear.y + U * 0.08 }, step[1], true, goldDark);
  frontLeg(U * 0.04, step[0], goldDark, 0);
  // tail (feathery, wagging)
  const tb = { x: rear.x - U * 0.12, y: rear.y - U * 0.06 };
  const ta = -2.0 - tailLift * 0.8 + wag;
  const t1 = { x: tb.x + Math.sin(ta) * U * 0.2, y: tb.y + Math.cos(ta) * U * 0.2 };
  const t2 = { x: t1.x + Math.sin(ta - 0.5) * U * 0.17, y: t1.y + Math.cos(ta - 0.5) * U * 0.17 };
  limbPatch(ctx, [tb, t1, t2], [U * 0.09, U * 0.12, U * 0.05], light);
  // body
  limbPatch(ctx, [rear, chest], [U * 0.34 * br, U * 0.33 * br], gold);
  circlePatch(ctx, (rear.x + chest.x) / 2 + U * 0.04, (rear.y + chest.y) / 2 + U * 0.08, U * 0.2, U * 0.07, light, null, Math.atan2(chest.y - rear.y, chest.x - rear.x));
  // near legs
  if (mode === 'stand') leg({ x: rear.x, y: rear.y + U * 0.1 }, step[3], true, gold); else haunch(gold);
  frontLeg(-U * 0.02, step[2], gold, raise);
  // neck + head
  const head = { x: chest.x + U * 0.17, y: chest.y - U * 0.24 + headDown * U * 0.22 - headUp * U * 0.03 };
  limbPatch(ctx, [{ x: chest.x - U * 0.02, y: chest.y }, head], [U * 0.26, U * 0.2], gold);
  limbPatch(ctx, [{ x: chest.x + U * 0.0, y: chest.y - U * 0.1 }, { x: chest.x + U * 0.15, y: chest.y - U * 0.12 }], U * 0.05, P.barnRed, null); // collar
  ctx.save(); ctx.translate(head.x, head.y); ctx.rotate(-headUp * 0.75 + headDown * 0.45);
  circlePatch(ctx, 0, 0, U * 0.15, U * 0.135, gold, '#fbe0a6');
  const o = mouthOpen(talk);
  if (o > 0.02) { ctx.fillStyle = '#6e2420'; ctx.beginPath(); ctx.ellipse(U * 0.16, U * 0.075, U * 0.08, U * 0.025 + U * 0.045 * o, 0.15, 0, 7); ctx.fill(); }
  circlePatch(ctx, U * 0.15, U * 0.03, U * 0.11, U * 0.07, light, null);           // snout
  if (o <= 0.02 && tongue) { ctx.fillStyle = '#e57c7c'; ctx.beginPath(); ctx.ellipse(U * 0.17, U * 0.105 + Math.sin(t * 9) * 1.5, U * 0.035, U * 0.05, 0, 0, 7); ctx.fill(); }
  ctx.strokeStyle = P.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(U * 0.1, U * 0.08); ctx.quadraticCurveTo(U * 0.17, U * 0.1, U * 0.24, U * 0.07); ctx.stroke();
  ctx.fillStyle = P.ink; ctx.beginPath(); ctx.ellipse(U * 0.255, U * 0.005, U * 0.035, U * 0.027, 0, 0, 7); ctx.fill(); // nose
  const bl = blinkAmt(t, seed);
  if (bl > 0.6 || eyesShut) { ctx.strokeStyle = P.ink; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(U * 0.05, -U * 0.04, U * 0.026, Math.PI + 0.3, -0.3); ctx.stroke(); }
  else { ctx.fillStyle = P.ink; ctx.beginPath(); ctx.arc(U * 0.05, -U * 0.04, U * 0.03, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(U * 0.06, -U * 0.05, U * 0.01, 0, 7); ctx.fill(); }
  ctx.strokeStyle = goldDark; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
  if (pose === 'sad') { ctx.moveTo(U * 0.0, -U * 0.08); ctx.lineTo(U * 0.08, -U * 0.1); } else { ctx.moveTo(U * 0.01, -U * 0.1); ctx.lineTo(U * 0.08, -U * 0.095); }
  ctx.stroke();
  const es = Math.sin(t * 2.1) * 0.08 + earDrop * 0.35 + (bounce ? Math.sin(t * 14) * 0.12 : 0);
  ctx.save(); ctx.translate(-U * 0.06, -U * 0.07); ctx.rotate(0.3 + es);
  circlePatch(ctx, 0, U * 0.08, U * 0.06, U * 0.11, goldDark, null);
  ctx.restore();
  ctx.restore();
  ctx.restore();
}

export function drawPerson(ctx, who, { x = 0, y = 0, scale = 1, t = 0, talk = 0, pose = 'stand', facing = 1 } = {}) {
  if (!people[who]) return;
  begin(ctx, { x, y, scale, facing });
  try {
    if (who === 'biscuit') drawDog(ctx, t, talk, pose);
    else drawHuman(ctx, who, t, talk, pose);
  } finally { ctx.restore(); }
}
