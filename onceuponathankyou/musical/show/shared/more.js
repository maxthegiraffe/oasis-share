// more.js: MORE, the glitch-neon showman who lives in every glowing screen.
//
//   drawMore(ctx, {x, y, scale, t, talk, glitch, suitOn, facing})
//     x, y     his feet on the floor;  scale 1 = about 500 px tall (a tall adult)
//     t        seconds (sway, cane, blinks, pings: pure functions of t)
//     talk     0..1 mouth open (pass stage.amp('more', t))
//     glitch   0..1 scanlines, RGB split, torn slices, flicker (1 = flickering out)
//     suitOn   true (default) = the lock-screen tailcoat; false = just a man in plain clothes
//     facing   1 (default) or -1 to mirror

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
}

const SKIN = '#f2c9a4', SKIN_SH = '#d9a27c', BLACK = '#0d0e16', GLOVE = '#fbfbff';
const DOT_COLS = ['#ff3b5c', '#37f29a', '#3ad1ff', '#ff5cf0', '#ffffff', '#ffd23a', '#7c8cff'];

// local bounds (for the glitch offscreen)
const BX = -300, BY = -560, BW = 560, BH = 590;

// seeded notification dots across the coat (in coat-local space)
const DOTS = (() => {
  const r = rng(42), out = [];
  for (let i = 0; i < 70; i++) {
    out.push({ x: (r() - 0.5) * 150, y: -100 - r() * 290, s: 2 + r() * 4, sq: r() < 0.55,
      c: DOT_COLS[Math.floor(r() * DOT_COLS.length)], ph: r() * TAU, sp: 0.6 + r() * 2.2 });
  }
  return out;
})();

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }

function coatGrad(ctx, y0, y1) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, '#16248a'); g.addColorStop(0.45, '#3a2fc0'); g.addColorStop(1, '#8a3ff0');
  return g;
}

function pose(o) {
  const t = o.t || 0;
  return {
    sway: Math.sin(t * 1.1) * 0.025,
    bob: Math.sin(t * 2.2) * 2.5,
    caneA: Math.sin(t * 1.3) * 0.12 + Math.sin(t * 0.47) * 0.05,
    gesture: smooth(0.5 + 0.5 * Math.sin(t * 0.85 - 0.6)),
    headTilt: Math.sin(t * 0.9 + 1) * 0.06,
  };
}

// ----- the suit -----
function coatShape(ctx) {
  ctx.beginPath();
  ctx.moveTo(-64, -382); ctx.quadraticCurveTo(-72, -330, -50, -238);
  ctx.lineTo(50, -238); ctx.quadraticCurveTo(72, -330, 64, -382);
  ctx.quadraticCurveTo(0, -398, -64, -382); ctx.closePath();
}
function tailsShape(ctx, t) {
  const fl = Math.sin(t * 1.6) * 6;
  ctx.beginPath();
  ctx.moveTo(-54, -250);
  ctx.quadraticCurveTo(-86, -170, -78 + fl, -78);
  ctx.quadraticCurveTo(-40, -120, -6, -196);
  ctx.lineTo(6, -196);
  ctx.quadraticCurveTo(40, -120, 84 + fl, -84);
  ctx.quadraticCurveTo(86, -170, 54, -250);
  ctx.closePath();
}

function dots(ctx, t, ping) {
  for (const d of DOTS) {
    const tw = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * d.sp + d.ph), 3);
    ctx.globalAlpha = tw;
    ctx.fillStyle = d.c;
    if (d.sq) ctx.fillRect(d.x - d.s / 2, d.y - d.s / 2, d.s, d.s);
    else { ctx.beginPath(); ctx.arc(d.x, d.y, d.s / 2, 0, TAU); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
}

function glove(ctx, x, y, a, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
  ctx.fillStyle = GLOVE; ctx.strokeStyle = '#b8bccb'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(0, 0, 15, 12, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-3, -11, 6, 9, -0.5, 0, TAU); ctx.fill(); ctx.stroke(); // thumb
  ctx.restore();
}

function arm(ctx, sx, sy, ex, ey, hx, hy, style) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(ex, ey, hx, hy);
  ctx.strokeStyle = style.edge; ctx.lineWidth = 30; ctx.stroke();
  ctx.strokeStyle = style.fill; ctx.lineWidth = 25; ctx.stroke();
}

function face(ctx, t, talk, suitOn) {
  // neck
  ctx.fillStyle = SKIN_SH; ctx.fillRect(-11, -408, 22, 28);
  // ears
  ctx.fillStyle = SKIN;
  ctx.beginPath(); ctx.ellipse(-37, -446, 7, 12, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(37, -446, 7, 12, 0, 0, TAU); ctx.fill();
  // face: long, with a pointed chin
  ctx.beginPath();
  ctx.moveTo(-36, -470); ctx.quadraticCurveTo(-40, -420, -20, -398); ctx.quadraticCurveTo(0, -386, 20, -398);
  ctx.quadraticCurveTo(40, -420, 36, -470); ctx.quadraticCurveTo(0, -500, -36, -470); ctx.closePath();
  const fg = ctx.createLinearGradient(-36, 0, 36, 0); fg.addColorStop(0, '#f7d6b6'); fg.addColorStop(1, '#e8b48d');
  ctx.fillStyle = fg; ctx.fill();
  // cheeks
  ctx.fillStyle = 'rgba(230,120,110,0.25)';
  ctx.beginPath(); ctx.ellipse(-22, -428, 8, 5, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(22, -428, 8, 5, 0, 0, TAU); ctx.fill();
  // brows: high, arched, showman
  ctx.strokeStyle = '#5b5f6e'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  const bl = Math.sin(t * 1.9) * 1.5 + talk * 3;
  ctx.beginPath(); ctx.moveTo(-28, -460 - bl); ctx.quadraticCurveTo(-17, -472 - bl, -6, -463 - bl); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -463 - bl); ctx.quadraticCurveTo(17, -472 - bl, 28, -460 - bl); ctx.stroke();
  // eyes: smiling almonds that blink
  const bt = (t + 1.1) % 3.9, blink = bt < 0.14 ? Math.sin((bt / 0.14) * Math.PI) : 0;
  for (const ex of [-16, 16]) {
    const h = 5.5 * (1 - blink);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(ex, -449, 8, Math.max(0.5, h), 0, 0, TAU); ctx.fill();
    if (h > 1) {
      ctx.fillStyle = suitOn ? '#2a3fae' : '#4a3a2a';
      ctx.beginPath(); ctx.arc(ex + 1.5, -449, Math.min(4, h), 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(ex + 2, -452, 1.6, 1.6);
    }
    ctx.strokeStyle = '#3a2a24'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(ex, -449, 8.5, Math.max(0.8, h + 0.5), 0, Math.PI, TAU); ctx.stroke();
  }
  // nose
  ctx.strokeStyle = '#c98e68'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(1, -446); ctx.quadraticCurveTo(6, -428, -1, -424); ctx.stroke();
  // mouth: the grin, opening with talk
  const open = clamp(talk, 0, 1) * 14;
  ctx.beginPath();
  ctx.moveTo(-17, -414); ctx.quadraticCurveTo(0, -404 + open * 0.2, 17, -414);
  ctx.quadraticCurveTo(0, -402 + open, -17, -414);
  ctx.closePath();
  if (open > 0.8) {
    ctx.fillStyle = '#5a1620'; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-16, -414, 32, 4.5);
    ctx.fillStyle = '#d0506a'; ctx.beginPath(); ctx.ellipse(0, -402 + open * 0.8, 8, 4, 0, 0, TAU); ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = '#ffffff'; ctx.fill();
  }
  ctx.strokeStyle = '#7a2a2a'; ctx.lineWidth = 2; ctx.stroke();
  // smile creases
  ctx.strokeStyle = 'rgba(160,90,70,0.6)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-21, -420); ctx.quadraticCurveTo(-24, -414, -20, -408); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(21, -420); ctx.quadraticCurveTo(24, -414, 20, -408); ctx.stroke();
  // silver hair, slicked back
  ctx.beginPath();
  ctx.moveTo(-38, -462); ctx.quadraticCurveTo(-44, -500, -18, -512);
  ctx.quadraticCurveTo(16, -526, 38, -506); ctx.quadraticCurveTo(46, -488, 38, -462);
  ctx.quadraticCurveTo(30, -482, 10, -488); ctx.quadraticCurveTo(-20, -490, -38, -462); ctx.closePath();
  const hg = ctx.createLinearGradient(0, -526, 0, -462); hg.addColorStop(0, '#ffffff'); hg.addColorStop(1, '#9ea6b8');
  ctx.fillStyle = hg; ctx.fill();
  ctx.strokeStyle = 'rgba(110,118,140,0.8)'; ctx.lineWidth = 1.5;
  for (let k = 0; k < 4; k++) {
    ctx.beginPath(); ctx.moveTo(-30 + k * 14, -486 + k * 1.5); ctx.quadraticCurveTo(-10 + k * 12, -514, 30, -500 + k * 3); ctx.stroke();
  }
}

function drawFigure(ctx, o, p) {
  const t = o.t || 0, talk = o.talk || 0, suitOn = o.suitOn !== false;
  ctx.save();
  ctx.translate(0, p.bob * 0.3);
  ctx.rotate(p.sway);

  if (suitOn) {
    // neon aura
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const ag = ctx.createRadialGradient(0, -300, 10, 0, -300, 260);
    ag.addColorStop(0, 'rgba(90,80,255,0.22)'); ag.addColorStop(1, 'rgba(40,0,120,0)');
    ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(0, -300, 260, 0, TAU); ctx.fill();
    ctx.restore();
    // tails (behind legs)
    tailsShape(ctx, t);
    ctx.fillStyle = coatGrad(ctx, -260, -80); ctx.fill();
    ctx.save(); ctx.clip();
    ctx.translate(0, 40); dots(ctx, t); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(140,120,255,0.8)'; ctx.lineWidth = 2;
    tailsShape(ctx, t); ctx.stroke(); ctx.restore();
  }
  // legs
  const legC = suitOn ? '#0a0b14' : '#6b5440';
  ctx.fillStyle = legC;
  ctx.beginPath(); ctx.moveTo(-36, -240); ctx.lineTo(-32, -12); ctx.lineTo(-10, -12); ctx.lineTo(-3, -232); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(36, -240); ctx.lineTo(34, -12); ctx.lineTo(12, -12); ctx.lineTo(3, -232); ctx.closePath(); ctx.fill();
  if (suitOn) { ctx.strokeStyle = 'rgba(80,90,140,0.6)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-22, -225); ctx.lineTo(-21, -14); ctx.moveTo(22, -225); ctx.lineTo(23, -14); ctx.stroke(); }
  // shoes
  ctx.fillStyle = suitOn ? '#05050a' : '#3a2a1e';
  ctx.beginPath(); ctx.ellipse(-26, -7, 26, 9, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(28, -7, 26, 9, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.ellipse(-34, -11, 8, 2, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(36, -11, 8, 2, 0, 0, TAU); ctx.fill();

  // arms: cane arm (screen left), gesture arm (screen right)
  const sleeve = suitOn ? { fill: '#3330b8', edge: '#7e6bff' } : { fill: '#8c8f98', edge: '#6b6e78' };
  const ca = p.caneA;
  const hand1 = { x: -150 + Math.sin(t * 1.3) * 6, y: -318 + Math.sin(t * 1.3 + 1) * 6 };
  const g = p.gesture;
  const hand2 = { x: lerp(26, 132, g), y: lerp(-336, -392, g) + Math.sin(t * 3) * 3 * g };

  // torso
  if (suitOn) {
    coatShape(ctx); ctx.fillStyle = coatGrad(ctx, -398, -238); ctx.fill();
    ctx.save(); ctx.clip(); dots(ctx, t); ctx.restore();
    // waistcoat + shirt
    ctx.beginPath(); ctx.moveTo(-22, -380); ctx.lineTo(0, -300); ctx.lineTo(22, -380); ctx.lineTo(28, -244); ctx.lineTo(-28, -244); ctx.closePath();
    ctx.fillStyle = '#e8e9f2'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-14, -382); ctx.lineTo(0, -310); ctx.lineTo(14, -382); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.fillStyle = '#9aa0b4'; for (const by of [-290, -270, -252]) { ctx.beginPath(); ctx.arc(0, by, 2.5, 0, TAU); ctx.fill(); }
    // lapels
    ctx.fillStyle = BLACK;
    ctx.beginPath(); ctx.moveTo(-26, -386); ctx.lineTo(-44, -360); ctx.lineTo(-30, -350); ctx.lineTo(-24, -244); ctx.lineTo(-18, -250); ctx.lineTo(-8, -372); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(26, -386); ctx.lineTo(44, -360); ctx.lineTo(30, -350); ctx.lineTo(24, -244); ctx.lineTo(18, -250); ctx.lineTo(8, -372); ctx.closePath(); ctx.fill();
    // bow tie
    ctx.beginPath(); ctx.moveTo(0, -384); ctx.lineTo(-16, -392); ctx.lineTo(-16, -376); ctx.closePath();
    ctx.moveTo(0, -384); ctx.lineTo(16, -392); ctx.lineTo(16, -376); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -384, 4, 0, TAU); ctx.fill();
    // neon rim
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(120,140,255,0.9)'; ctx.lineWidth = 2;
    coatShape(ctx); ctx.stroke();
    // scanlines on the coat (his signature, even when calm)
    coatShape(ctx); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let yy = -398 + ((t * 30) % 6); yy < -238; yy += 6) ctx.fillRect(-80, yy, 160, 1.5);
    ctx.restore();
  } else {
    // plain clothes: a soft grey sweater over a collared shirt
    coatShape(ctx); ctx.fillStyle = '#8c8f98'; ctx.fill();
    ctx.strokeStyle = '#6b6e78'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#dfe3ea';
    ctx.beginPath(); ctx.moveTo(-14, -386); ctx.lineTo(0, -366); ctx.lineTo(14, -386); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7a7d86'; ctx.lineWidth = 1.5;
    for (let yy = -350; yy < -246; yy += 14) { ctx.beginPath(); ctx.moveTo(-54, yy); ctx.lineTo(54, yy); ctx.stroke(); }
  }

  // cane arm
  arm(ctx, -58, -372, -118, -330, hand1.x, hand1.y, sleeve);
  if (suitOn) {
    // cane with a little bell
    ctx.save(); ctx.translate(hand1.x, hand1.y); ctx.rotate(-0.35 + ca);
    ctx.strokeStyle = '#141420'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(60, 0); ctx.lineTo(-115, 0); ctx.stroke();
    ctx.strokeStyle = '#d8b25a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-108, 0); ctx.lineTo(-118, 0); ctx.stroke();
    ctx.translate(-116, 2);
    ctx.rotate(0.35 - ca + Math.sin(t * 4.2) * 0.25 * (0.5 + 0.5 * Math.sin(t * 0.7)));
    ctx.strokeStyle = '#a07a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, 14); ctx.quadraticCurveTo(-5, 22, -15, 36); ctx.lineTo(15, 36); ctx.quadraticCurveTo(5, 22, 4, 14); ctx.closePath();
    const bg = ctx.createLinearGradient(-15, 0, 15, 0); bg.addColorStop(0, '#8a5d14'); bg.addColorStop(0.45, '#ffe08a'); bg.addColorStop(1, '#a06c18');
    ctx.fillStyle = bg; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 38, 3.5, 0, TAU); ctx.fillStyle = '#5a3a0a'; ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    const bgl = ctx.createRadialGradient(0, 28, 1, 0, 28, 46); bgl.addColorStop(0, 'rgba(255,200,90,0.5)'); bgl.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = bgl; ctx.beginPath(); ctx.arc(0, 28, 46, 0, TAU); ctx.fill();
    ctx.restore();
    glove(ctx, hand1.x, hand1.y, 0.4);
  } else {
    ctx.fillStyle = SKIN; ctx.beginPath(); ctx.ellipse(hand1.x, hand1.y, 12, 10, 0.4, 0, TAU); ctx.fill();
  }
  // gesture arm
  arm(ctx, 58, -372, lerp(84, 120, g), lerp(-300, -340, g), hand2.x, hand2.y, sleeve);
  if (suitOn) glove(ctx, hand2.x, hand2.y, lerp(-2.4, -0.6, g));
  else { ctx.fillStyle = SKIN; ctx.beginPath(); ctx.ellipse(hand2.x, hand2.y, 12, 10, 0, 0, TAU); ctx.fill(); }

  // head
  ctx.save(); ctx.translate(0, -400); ctx.rotate(p.headTilt); ctx.translate(0, 400);
  face(ctx, t, talk, suitOn);
  ctx.restore();

  // notification ping: a red badge pops by his shoulder every few seconds
  if (suitOn) {
    const cyc = 4.6, k = (t % cyc) / cyc, n = Math.floor(t / cyc);
    if (k < 0.3) {
      const pop = Math.sin((k / 0.3) * Math.PI), sc = 0.6 + 0.5 * Math.min(1, k / 0.06);
      const px = 70 + hash(n) * 60, py = -470 - hash(n + 7) * 50;
      ctx.save(); ctx.translate(px, py); ctx.scale(sc, sc); ctx.globalAlpha = pop;
      ctx.globalCompositeOperation = 'lighter';
      const pg = ctx.createRadialGradient(0, 0, 2, 0, 0, 30); pg.addColorStop(0, 'rgba(255,60,90,0.6)'); pg.addColorStop(1, 'rgba(255,60,90,0)');
      ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#ff2d55'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 14px -apple-system, Helvetica, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (o.facing === -1) ctx.scale(-1, 1); // keep the number readable when mirrored
      ctx.fillText(String(1 + Math.floor(hash(n + 3) * 9)), 0, 1);
      // expanding ring
      ctx.strokeStyle = `rgba(255,80,120,${1 - k / 0.3})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 12 + (k / 0.3) * 24, 0, TAU); ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
}

// offscreen canvases for the glitch pass (reused)
let offA = null, offR = null, offC = null;
function canvasOf(c, w, h) {
  if (!c) c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  return c;
}

export function drawMore(ctx, o = {}) {
  const { x = 0, y = 0, scale = 1, t = 0 } = o;
  const f = o.facing === -1 ? -1 : 1;
  const glitch = clamp(o.glitch || 0, 0, 1);
  const p = pose(o);

  if (glitch < 0.01) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale * f, scale);
    drawFigure(ctx, o, p);
    ctx.restore();
    return;
  }

  // Glitch: render to an offscreen at device resolution, then split channels, tear slices, add scanlines.
  const m = ctx.getTransform(), k = Math.max(0.25, Math.hypot(m.a, m.b)) * scale;
  const w = Math.ceil(BW * k), h = Math.ceil(BH * k);
  offA = canvasOf(offA, w, h); offR = canvasOf(offR, w, h); offC = canvasOf(offC, w, h);
  const a = offA.getContext('2d');
  a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, w, h);
  a.setTransform(k * f, 0, 0, k, (f > 0 ? -BX : BX + BW) * k, -BY * k);
  drawFigure(a, o, p);
  a.setTransform(1, 0, 0, 1, 0, 0);
  // scanlines cut into the figure
  a.globalCompositeOperation = 'destination-out';
  a.fillStyle = `rgba(0,0,0,${0.25 + 0.45 * glitch})`;
  const step = Math.max(2, Math.round(4 * k));
  for (let yy = (Math.floor(t * 60) % step); yy < h; yy += step) a.fillRect(0, yy, w, Math.max(1, step * 0.4));
  a.globalCompositeOperation = 'source-over';

  const tint = (c, col) => {
    const g = c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h);
    g.drawImage(offA, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over';
  };
  tint(offR, '#ff2050'); tint(offC, '#20e8ff');

  const fr = Math.floor(t * 14);
  // flicker out: at high glitch whole frames drop
  const drop = glitch > 0.55 && hash(fr * 1.37) < (glitch - 0.55) * 1.6;
  const dx0 = f > 0 ? x + BX * scale : x - (BX + BW) * scale, dy0 = y + BY * scale, dw = BW * scale, dh = BH * scale;
  const split = (3 + 14 * glitch) * scale * (0.6 + 0.8 * hash(fr + 0.5));

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = drop ? 0.35 : 0.55 + 0.35 * glitch;
  ctx.drawImage(offR, dx0 - split, dy0, dw, dh);
  ctx.drawImage(offC, dx0 + split, dy0 + split * 0.2, dw, dh);
  ctx.restore();

  if (!drop) {
    // torn horizontal slices
    const N = 14;
    ctx.save(); ctx.globalAlpha = 1 - glitch * 0.25;
    for (let i = 0; i < N; i++) {
      const h0 = hash(i * 3.1 + fr * 0.71);
      const shift = h0 < 0.25 + glitch * 0.35 ? (hash(i + fr * 1.9) - 0.5) * 80 * glitch * scale : 0;
      const sy = (i / N) * h, sh = h / N;
      ctx.drawImage(offA, 0, sy, w, sh, dx0 + shift, dy0 + (i / N) * dh, dw, dh / N);
    }
    ctx.restore();
  }
  // a few bright noise bars
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) {
    if (hash(fr * 2.3 + i * 11) < glitch * 0.8) {
      const by = dy0 + hash(fr + i * 5.7) * dh, bh = (2 + hash(fr + i) * 6) * scale;
      ctx.fillStyle = `rgba(${i === 0 ? '255,60,120' : i === 1 ? '60,220,255' : '220,220,255'},${0.25 + 0.3 * glitch})`;
      ctx.fillRect(dx0 + dw * 0.2, by, dw * 0.6, bh);
    }
  }
  ctx.restore();
}
