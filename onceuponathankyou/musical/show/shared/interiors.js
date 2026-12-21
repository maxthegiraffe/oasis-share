// interiors.js: the inside of each family's home, each in its own country's art style (README table).
//
//   drawRoom(ctx, fam, t, o)    paints the whole 1920x1080 room behind the people
//   drawFront(ctx, fam, t, o)   paints what stands in front of seated people (table tops), if any
//   ROOM[fam]                   {floor, spots: {name: [x, y]}} where people stand / sit / devices sit
// o: {cold 0..1 MORE's blue light over the room, door 0..1 (korea: a closed door slides over the sky),
//     swipe 0..1 (france: the view swiped away), dust (peru: seconds since a kick, or -1), dry 0..1 (peru cracks),
//     night 0..1 (us: dim), memory 0..1 (us: warm light on Grandma's chair)}
// Static parts are drawn once into offscreen canvases; only the moving bits are drawn per frame.

const W = 1920, H = 1080, TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, k) => a + (b - a) * k;
function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function noise(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i) * (1 - u) + hash(i + 1) * u; }
function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
}
function mk(w = W, h = H) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
const cache = {};
function once(key, fn) { if (!cache[key]) { const c = mk(); fn(c.getContext('2d'), c); cache[key] = c; } return cache[key]; }
function rgl(ctx, x, y, r, col, a = 1) {
  if (a <= 0.005) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = clamp(a);
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
}

export const ROOM = {
  us: { floor: 900, spots: { walt: [1430, 900], maisie: [900, 900], luke: [330, 900], mom: [560, 900], chair: [1080, 900], june: [1080, 900], laptop: [650, 615], more: [1640, 905] } },
  brazil: { floor: 920, spots: { davi: [900, 920], bia: [1160, 920], mae: [620, 920], seujorge: [1450, 920], cida: [330, 920], beto: [1690, 920], more: [600, 925] } },
  oman: { floor: 900, spots: { salim: [430, 900], hamad: [1020, 900], mariam: [1300, 900], goat: [1610, 905], more: [760, 905] } },
  japan: { floor: 900, spots: { hana: [930, 900], fumiko: [330, 900], more: [500, 905] } },
  peru: { floor: 910, spots: { rosa: [1050, 910], inti: [880, 910], killa: [1400, 910], more: [520, 915] } },
  korea: { floor: 900, spots: { minho: [420, 900], jun: [1060, 900], seoyeon: [1450, 900], more: [1500, 905] } },
  france: { floor: 880, spots: { lea: [850, 880], theo: [1090, 880], odette: [1500, 880], more: [1560, 885] } },
  israel: { floor: 900, spots: { avi: [960, 900], ima: [700, 900], abba: [1220, 900], tamar: [420, 900], eitan: [1500, 900], more: [960, 640] } },
};

export function drawRoom(ctx, fam, t, o = {}) {
  const f = ROOMS[fam];
  if (!f) { ctx.fillStyle = '#111'; ctx.fillRect(0, 0, W, H); return; }
  ctx.save();
  f.back(ctx, t, o);
  ctx.restore();
}
export function drawFront(ctx, fam, t, o = {}) {
  const f = ROOMS[fam];
  ctx.save();
  if (f && f.front) f.front(ctx, t, o);
  ctx.restore();
}
// MORE's cold light over everything already drawn (people included): call last.
export function coldWash(ctx, cold, x = W / 2, y = H / 2) {
  if (cold <= 0.01) return;
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  const r = Math.round(lerp(255, 120, cold)), g = Math.round(lerp(255, 150, cold)), b = 255;
  ctx.fillStyle = `rgb(${r},${g},${b})`; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';
  const gr = ctx.createRadialGradient(x, y, 0, x, y, 700);
  gr.addColorStop(0, `rgba(40,80,220,${0.22 * cold})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// ============================================================ United States: quilt
const Q = { red: '#a8322d', mustard: '#d9a23a', denim: '#3e5f8a', cream: '#f3e6c8', sage: '#7f9a6a', rust: '#b5512c', tweed: '#7a5536', thread: '#fff4dc', ink: '#3a2418' };
function stitchRect(c, x, y, w, h, col = Q.thread, inset = 7) {
  c.save(); c.setLineDash([9, 7]); c.strokeStyle = col; c.globalAlpha = 0.75; c.lineWidth = 2.2;
  c.strokeRect(x + inset, y + inset, w - inset * 2, h - inset * 2); c.restore();
}
function gingham(c, x, y, w, h, base, line, step = 18) {
  c.fillStyle = base; c.fillRect(x, y, w, h);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = line;
  for (let i = x; i < x + w; i += step * 2) c.fillRect(i, y, step, h);
  for (let j = y; j < y + h; j += step * 2) c.fillRect(x, j, w, step);
  c.restore();
}
function usStatic(c) {
  const R = rng(7);
  const cols = [Q.cream, '#e8cf9a', Q.mustard, '#c9846a', Q.sage, '#d9c3a0', '#b9a37f'];
  for (let y = 0; y < 640; y += 128) for (let x = 0; x < W; x += 128) {
    const k = Math.floor(R() * cols.length), g = R();
    if (g < 0.3) gingham(c, x, y, 128, 128, '#efe2c4', 'rgba(168,50,45,0.28)', 16);
    else { c.fillStyle = cols[k]; c.fillRect(x, y, 128, 128); }
    if (R() < 0.25) { // a quilt star block
      c.fillStyle = 'rgba(168,50,45,0.55)'; c.beginPath(); c.moveTo(x + 64, y + 18); c.lineTo(x + 110, y + 64); c.lineTo(x + 64, y + 110); c.lineTo(x + 18, y + 64); c.closePath(); c.fill();
    }
    stitchRect(c, x, y, 128, 128);
  }
  // wainscot
  for (let x = 0; x < W; x += 96) { c.fillStyle = x % 192 ? '#3e5f8a' : '#36557c'; c.fillRect(x, 640, 96, 200); stitchRect(c, x, 640, 96, 200, Q.thread, 6); }
  c.fillStyle = Q.red; c.fillRect(0, 630, W, 18); stitchRect(c, 0, 628, W, 22, Q.thread, 4);
  // floor planks
  for (let y = 840; y < H; y += 60) for (let x = -((y / 60) % 2) * 90; x < W; x += 180) {
    c.fillStyle = ((x + y) / 60) % 3 < 1 ? '#8a6040' : ((x + y) / 60) % 3 < 2 ? '#7a5536' : '#93694a'; c.fillRect(x, y, 180, 60); stitchRect(c, x, y, 180, 60, '#f3e6c8', 5);
  }
  // window with the bare orchard
  c.fillStyle = Q.cream; c.fillRect(1220, 130, 420, 460);
  const sky = c.createLinearGradient(0, 150, 0, 560); sky.addColorStop(0, '#b8c7d6'); sky.addColorStop(1, '#e6dcc8');
  c.fillStyle = sky; c.fillRect(1240, 150, 380, 420);
  c.fillStyle = '#9aa58a'; c.fillRect(1240, 480, 380, 90);
  c.strokeStyle = '#5a3c28'; c.lineCap = 'round';
  const tree = (x, y, len, ang, w, d) => {
    if (d <= 0 || len < 6) return;
    const x2 = x + Math.sin(ang) * len, y2 = y - Math.cos(ang) * len;
    c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke();
    tree(x2, y2, len * 0.72, ang - 0.45 - R() * 0.2, w * 0.65, d - 1);
    tree(x2, y2, len * 0.7, ang + 0.4 + R() * 0.2, w * 0.65, d - 1);
  };
  c.save(); c.beginPath(); c.rect(1240, 150, 380, 420); c.clip();
  for (const [x, s] of [[1290, 0.8], [1420, 1.1], [1560, 0.9]]) tree(x, 520, 60 * s, 0, 9 * s, 6);
  c.restore();
  c.fillStyle = Q.cream; c.fillRect(1424, 150, 12, 420); c.fillRect(1240, 352, 380, 12);
  stitchRect(c, 1220, 130, 420, 460, Q.ink, 8);
  // counter with leftovers
  c.fillStyle = '#c9a36a'; c.fillRect(0, 560, 300, 30); stitchRect(c, 0, 560, 300, 30, Q.ink, 4);
  gingham(c, 0, 590, 300, 250, '#a8322d', 'rgba(255,240,220,0.25)', 22); stitchRect(c, 0, 590, 300, 250);
  c.fillStyle = '#eee4cf'; c.beginPath(); c.ellipse(110, 552, 90, 20, 0, 0, TAU); c.fill();
  c.fillStyle = '#a0612f'; c.beginPath(); c.ellipse(110, 534, 60, 30, 0, Math.PI, 0); c.fill();
  c.fillStyle = '#c98a3e'; c.beginPath(); c.moveTo(235, 548); c.arc(235, 548, 45, 0.3, TAU - 0.5); c.closePath(); c.fill();
  c.strokeStyle = '#7a4a1e'; c.lineWidth = 3; c.stroke();
}
function usTable(c) { // table top + cloth (front layer) and the empty chair
  gingham(c, 380, 610, 620, 110, '#f3e6c8', 'rgba(168,50,45,0.35)', 20); stitchRect(c, 380, 610, 620, 110);
  c.fillStyle = Q.tweed; c.fillRect(400, 720, 22, 170); c.fillRect(958, 720, 22, 170);
}
function usChair(c) {
  c.fillStyle = Q.red; c.fillRect(1010, 470, 22, 420); c.fillRect(1130, 470, 22, 420);
  for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? Q.mustard : Q.red; c.fillRect(1010, 490 + i * 46, 142, 20); }
  c.fillStyle = Q.mustard; c.fillRect(996, 700, 172, 28); stitchRect(c, 996, 700, 172, 28, Q.thread, 4);
}
const usBack = (ctx, t, o) => {
  ctx.drawImage(once('us', usStatic), 0, 0);
  // curtains sway
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? 1180 : 1600, sw = 8 * Math.sin(t * 0.9 + side);
    ctx.save(); ctx.beginPath(); ctx.moveTo(x0, 110); ctx.lineTo(x0 + 80, 110); ctx.quadraticCurveTo(x0 + 70 + sw, 360, x0 + 80 + sw * 1.6, 610); ctx.lineTo(x0 + sw * 1.6, 610); ctx.closePath(); ctx.clip();
    gingham(ctx, x0 - 20, 110, 130, 510, '#a8322d', 'rgba(255,240,220,0.3)', 14); ctx.restore();
  }
  // sun shaft + dust motes
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const sh = ctx.createLinearGradient(1300, 200, 900, 900); sh.addColorStop(0, 'rgba(255,240,200,0.16)'); sh.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = sh; ctx.beginPath(); ctx.moveTo(1240, 160); ctx.lineTo(1620, 160); ctx.lineTo(1300, 900); ctx.lineTo(700, 900); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 40; i++) {
    const x = 900 + hash(i) * 600 + Math.sin(t * 0.3 + i) * 30, y = 200 + ((hash(i * 3) * 700 + t * 12 * (0.5 + hash(i * 5))) % 700);
    ctx.fillStyle = `rgba(255,240,200,${0.25 + 0.25 * Math.sin(t * 2 + i)})`; ctx.fillRect(x, y, 2.5, 2.5);
  }
  ctx.restore();
  if (o.memory > 0) rgl(ctx, 1080, 560, 420, 'rgba(255,200,120,0.6)', o.memory);
  usChair(ctx);
};
const usFront = (ctx, t, o) => { ctx.drawImage(once('usTable', usTable), 0, 0); };

// ============================================================ Brazil: modernism
const BRC = { green: '#1f9a54', yellow: '#f7c531', blue: '#2a6fd6', pink: '#f06aa0', orange: '#f08a2a', sky: '#59b6ee', ink: '#14151a' };
function brStatic(c) {
  const R = rng(11);
  c.fillStyle = BRC.sky; c.fillRect(0, 0, W, H);
  c.fillStyle = '#8fd0f4'; c.fillRect(0, 360, W, 200);
  // sugarloaf-ish blocks
  c.fillStyle = '#2b8a6a'; c.beginPath(); c.moveTo(1180, 560); c.quadraticCurveTo(1300, 160, 1420, 560); c.fill();
  c.fillStyle = '#237055'; c.beginPath(); c.moveTo(1380, 560); c.quadraticCurveTo(1500, 300, 1640, 560); c.fill();
  // hillside houses: flat colour blocks
  const cols = [BRC.pink, BRC.yellow, BRC.blue, BRC.green, BRC.orange, '#ffffff', '#9b5de5'];
  for (let row = 0; row < 5; row++) for (let x = -40 + row * 23; x < 1160; x += 90 + R() * 50) {
    const w = 70 + R() * 60, h = 60 + R() * 50, y = 330 + row * 70 + R() * 20 - (x < 600 ? (600 - x) * 0.18 : 0);
    c.fillStyle = cols[Math.floor(R() * cols.length)]; c.fillRect(x, y, w, h);
    c.fillStyle = BRC.ink; for (let k = 0; k < 2; k++) c.fillRect(x + 12 + k * (w * 0.45), y + 16, 14, 18);
  }
  // parapet
  c.fillStyle = BRC.green; c.fillRect(0, 700, W, 90); c.fillStyle = BRC.yellow; c.fillRect(0, 692, W, 14);
  // wave pavement
  c.fillStyle = '#f4f1ea'; c.fillRect(0, 790, W, H - 790);
  c.fillStyle = BRC.ink;
  for (let b = 0; b < 9; b++) {
    const y0 = 800 + b * 36;
    c.beginPath(); c.moveTo(0, y0);
    for (let x = 0; x <= W; x += 16) c.lineTo(x, y0 + Math.sin(x / 70 + b * 1.3) * 10);
    for (let x = W; x >= 0; x -= 16) c.lineTo(x, y0 + 14 + Math.sin(x / 70 + b * 1.3) * 10);
    c.closePath(); c.fill();
  }
}
const brBack = (ctx, t, o) => {
  ctx.drawImage(once('br', brStatic), 0, 0);
  // sun
  ctx.fillStyle = BRC.yellow; ctx.beginPath(); ctx.arc(1700, 170, 80 + 4 * Math.sin(t * 2), 0, TAU); ctx.fill();
  // flat clouds drifting
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 3; i++) { const x = ((i * 700 + t * 18) % 2400) - 300, y = 90 + i * 70; ctx.beginPath(); ctx.roundRect(x, y, 220, 44, 22); ctx.fill(); ctx.beginPath(); ctx.roundRect(x + 60, y - 26, 120, 44, 22); ctx.fill(); }
  // bunting
  ctx.strokeStyle = BRC.ink; ctx.lineWidth = 2; ctx.beginPath();
  const by = (x) => 120 + 60 * Math.sin((x / W) * Math.PI) + 6 * Math.sin(t * 1.3 + x / 200);
  ctx.moveTo(0, by(0)); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, by(x)); ctx.stroke();
  const bc = [BRC.pink, BRC.yellow, BRC.blue, BRC.green, BRC.orange];
  for (let i = 0; i < 24; i++) { const x = 40 + i * 80, y = by(x); ctx.fillStyle = bc[i % 5]; ctx.beginPath(); ctx.moveTo(x - 22, y); ctx.lineTo(x + 22, y); ctx.lineTo(x + 3 * Math.sin(t * 2 + i), y + 44); ctx.closePath(); ctx.fill(); }
  // balloons
  for (let i = 0; i < 6; i++) {
    const bx = 120 + i * 330 + 20 * Math.sin(t * 0.8 + i * 2), byy = 300 + 30 * Math.sin(t * 1.1 + i);
    ctx.strokeStyle = 'rgba(20,20,26,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx, byy + 52); ctx.quadraticCurveTo(bx + 15 * Math.sin(t + i), byy + 200, bx + 10, 700); ctx.stroke();
    ctx.fillStyle = bc[(i + 2) % 5]; ctx.beginPath(); ctx.ellipse(bx, byy, 40, 52, 0.1 * Math.sin(t + i), 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(bx - 14, byy - 18, 8, 14, -0.4, 0, TAU); ctx.fill();
  }
};
const brFront = (ctx, t, o) => {
  // party table with the cake
  ctx.fillStyle = BRC.pink; ctx.fillRect(1250, 760, 360, 30); ctx.fillStyle = BRC.blue; ctx.fillRect(1270, 790, 24, 130); ctx.fillRect(1566, 790, 24, 130);
  ctx.fillStyle = '#fff'; ctx.fillRect(1330, 690, 200, 70); ctx.fillStyle = BRC.yellow; ctx.fillRect(1330, 712, 200, 14);
  ctx.fillStyle = BRC.pink; ctx.fillRect(1360, 650, 140, 40);
  for (let i = 0; i < 8; i++) { const x = 1372 + i * 17; ctx.fillStyle = bcSafe(i); ctx.fillRect(x, 622, 6, 28);
    const fl = 1 + 0.25 * Math.sin(t * 13 + i * 2); ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.ellipse(x + 3, 612, 4, 8 * fl, 0, 0, TAU); ctx.fill(); }
  rgl(ctx, 1430, 615, 140, 'rgba(255,190,80,0.35)', 1);
};
const bcSafe = (i) => [BRC.pink, BRC.yellow, BRC.blue, BRC.green, BRC.orange][i % 5];

// ============================================================ Oman: geometric night
function star8(c, x, y, r) {
  c.beginPath();
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU - Math.PI / 2, rr = i % 2 ? r * 0.62 : r; i ? c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath();
}
function omStatic(c) {
  const R = rng(5);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b0f33'); g.addColorStop(0.7, '#1f2560'); g.addColorStop(1, '#2c2a5a');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // tessellation of eight-point stars in the sky
  c.strokeStyle = 'rgba(170,180,255,0.10)'; c.lineWidth = 1.5;
  for (let y = 40; y < 640; y += 120) for (let x = (y / 120) % 2 ? 60 : 0; x < W + 60; x += 120) { star8(c, x, y, 46); c.stroke(); c.strokeRect(x - 18, y - 18, 36, 36); }
  // mountains
  c.fillStyle = '#151838';
  c.beginPath(); c.moveTo(0, 620); for (let x = 0; x <= W; x += 60) c.lineTo(x, 470 + 110 * noise(x / 260) - 60 * noise(x / 90)); c.lineTo(W, 720); c.lineTo(0, 720); c.fill();
  // terraces in the valley
  for (let k = 0; k < 4; k++) { c.fillStyle = `rgba(120,110,80,${0.25 + k * 0.08})`; c.fillRect(0, 640 + k * 30, W, 26); }
  // stone house with an arched doorway
  c.fillStyle = '#b89a6a'; c.fillRect(0, 180, 640, 720);
  for (let y = 180; y < 900; y += 34) for (let x = ((y / 34) % 2) * 30; x < 640; x += 60) { c.fillStyle = `rgba(80,60,30,${0.12 + R() * 0.12})`; c.fillRect(x + 2, y + 2, 56, 30); }
  c.fillStyle = '#2a1d14'; c.beginPath(); c.moveTo(300, 900); c.lineTo(300, 560); c.arc(420, 560, 120, Math.PI, 0); c.lineTo(540, 900); c.closePath(); c.fill();
  c.strokeStyle = '#e8d9b0'; c.lineWidth = 6; c.stroke();
  // geometric band over the door
  for (let x = 40; x < 620; x += 56) { star8(c, x, 230, 20); c.fillStyle = '#3d4a9a'; c.fill(); c.strokeStyle = '#e8d9b0'; c.lineWidth = 2; c.stroke(); }
  // small hut on the right (the bathroom)
  c.fillStyle = '#a88c5e'; c.fillRect(1480, 600, 300, 300);
  c.fillStyle = '#1e150f'; c.fillRect(1560, 700, 110, 200);
  c.strokeStyle = '#e8d9b0'; c.lineWidth = 4; c.strokeRect(1560, 700, 110, 200);
  // terrace floor
  c.fillStyle = '#8f7a55'; c.fillRect(0, 900, W, 180);
  c.fillStyle = 'rgba(0,0,0,0.25)'; for (let x = 0; x < W; x += 140) c.fillRect(x, 900, 3, 180);
  // falaj channel
  c.fillStyle = '#5d5040'; c.fillRect(0, 960, W, 44);
}
const omBack = (ctx, t, o) => {
  ctx.drawImage(once('om', omStatic), 0, 0);
  // moon + stars
  rgl(ctx, 1260, 170, 200, 'rgba(220,230,255,0.25)'); ctx.fillStyle = '#eef0ff'; ctx.beginPath(); ctx.arc(1260, 170, 46, 0, TAU); ctx.fill();
  ctx.fillStyle = '#1f2560'; ctx.beginPath(); ctx.arc(1280, 158, 42, 0, TAU); ctx.fill();
  for (let i = 0; i < 70; i++) { const x = 650 + hash(i) * 1270, y = hash(i * 7) * 460; ctx.fillStyle = `rgba(230,235,255,${0.3 + 0.5 * (0.5 + 0.5 * Math.sin(t * (1 + hash(i * 3) * 3) + i))})`; ctx.fillRect(x, y, 2, 2); }
  // warm lamp in the doorway
  rgl(ctx, 420, 700, 260, 'rgba(255,190,110,0.35)');
  // falaj water shimmer
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const wg = ctx.createLinearGradient(0, 966, 0, 998); wg.addColorStop(0, 'rgba(160,190,230,0.55)'); wg.addColorStop(1, 'rgba(90,120,180,0.4)');
  ctx.fillStyle = wg; ctx.fillRect(0, 966, W, 32);
  for (let i = 0; i < 60; i++) { const x = ((hash(i) * W + t * 90) % W), y = 970 + hash(i * 5) * 24; ctx.fillStyle = `rgba(240,248,255,${0.5 * (0.5 + 0.5 * Math.sin(t * 5 + i))})`; ctx.fillRect(x, y, 26, 2); }
  ctx.restore();
  // palm frond swaying
  ctx.save(); ctx.translate(1850, 610); ctx.rotate(0.05 * Math.sin(t * 0.8));
  ctx.strokeStyle = '#3a3a20'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(0, 300); ctx.quadraticCurveTo(-20, 150, 0, 0); ctx.stroke();
  ctx.fillStyle = '#1e3a2a';
  for (let i = 0; i < 7; i++) { ctx.save(); ctx.rotate(-1.6 + i * 0.5 + 0.06 * Math.sin(t * 1.4 + i)); ctx.beginPath(); ctx.ellipse(0, -90, 20, 100, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  ctx.restore();
};

// ============================================================ Japan: sumi-e ink on paper
function brush(c, pts, w, col, alpha, seed) {
  const R = rng(seed);
  c.save(); c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
  for (let b = 0; b < 7; b++) {
    const off = (R() - 0.5) * w * 0.8;
    c.globalAlpha = alpha * (0.35 + R() * 0.5); c.lineWidth = w * (0.25 + R() * 0.45);
    c.beginPath();
    pts.forEach((p, i) => { const nx = p[0] + off + (R() - 0.5) * 3, ny = p[1] + off * 0.3 + (R() - 0.5) * 3; i ? c.lineTo(nx, ny) : c.moveTo(nx, ny); });
    c.stroke();
  }
  c.restore();
}
function jpStatic(c) {
  const R = rng(21);
  c.fillStyle = '#e9dfc8'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(90,70,40,${R() * 0.07})`; c.fillRect(R() * W, R() * H, 1 + R() * 2, 1 + R() * 2); }
  // ink wash wall shading
  for (let i = 0; i < 6; i++) { const g = c.createRadialGradient(R() * W, R() * 500, 10, R() * W, R() * 600, 500); g.addColorStop(0, 'rgba(40,40,50,0.12)'); g.addColorStop(1, 'rgba(40,40,50,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  // shoji screens
  for (let x = 120; x < 900; x += 260) {
    brush(c, [[x, 120], [x, 840]], 18, '#2b2520', 0.85, x);
    brush(c, [[x + 250, 120], [x + 250, 840]], 18, '#2b2520', 0.85, x + 1);
    for (let y = 200; y < 840; y += 80) brush(c, [[x, y], [x + 250, y]], 5, '#2b2520', 0.5, x + y);
    for (let xx = x + 62; xx < x + 250; xx += 62) brush(c, [[xx, 120], [xx, 840]], 5, '#2b2520', 0.5, xx);
  }
  // beams and posts
  brush(c, [[0, 110], [W, 104]], 34, '#1d1814', 0.9, 3);
  brush(c, [[1000, 100], [1004, 860]], 30, '#1d1814', 0.9, 4);
  // tokonoma alcove with a hanging scroll (an ink branch) and the kintsugi bowl
  brush(c, [[1700, 180], [1700, 860]], 22, '#1d1814', 0.9, 5);
  c.fillStyle = 'rgba(240,232,212,0.9)'; c.fillRect(1760, 200, 110, 380);
  brush(c, [[1780, 520], [1810, 420], [1840, 330], [1850, 260]], 6, '#1d1814', 0.8, 6);
  for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(190,40,40,0.75)'; c.beginPath(); c.arc(1800 + R() * 50, 300 + R() * 180, 5, 0, TAU); c.fill(); }
  // tatami lines
  for (let y = 860; y < H; y += 70) brush(c, [[0, y], [W, y + 6]], 4, '#4b3d2a', 0.45, y);
  c.fillStyle = 'rgba(150,140,90,0.18)'; c.fillRect(0, 850, W, 230);
  // grand piano in profile (keyboard toward the left)
  c.fillStyle = '#141216';
  c.beginPath(); c.moveTo(1090, 560); c.lineTo(1580, 560); c.bezierCurveTo(1700, 560, 1690, 680, 1580, 690); c.lineTo(1090, 690); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(1120, 560); c.lineTo(1560, 380); c.lineTo(1580, 392); c.lineTo(1150, 565); c.fill(); // lid prop
  c.fillRect(1120, 690, 24, 190); c.fillRect(1520, 690, 24, 190);
  c.fillStyle = '#f2ecdc'; c.fillRect(1060, 600, 60, 26);
  c.fillStyle = '#111'; for (let k = 0; k < 6; k++) c.fillRect(1064 + k * 9, 600, 4, 14);
  brush(c, [[1090, 560], [1580, 560]], 4, '#e0d6bf', 0.25, 9);
  // piano bench
  c.fillStyle = '#1d1814'; c.fillRect(860, 760, 160, 22); c.fillRect(870, 782, 14, 100); c.fillRect(996, 782, 14, 100);
}
const jpBack = (ctx, t, o) => {
  ctx.drawImage(once('jp', jpStatic), 0, 0);
  // drifting ink wash (2 am darkness)
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const x = 400 + i * 600 + 120 * Math.sin(t * 0.13 + i * 2), y = 400 + 80 * Math.cos(t * 0.11 + i);
    const g = ctx.createRadialGradient(x, y, 30, x, y, 700); g.addColorStop(0, 'rgba(20,22,40,0.32)'); g.addColorStop(1, 'rgba(20,22,40,0.12)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
  // the kintsugi bowl with gold cracks glinting
  ctx.fillStyle = '#2d2a2a'; ctx.beginPath(); ctx.ellipse(1815, 760, 50, 26, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#3c3838'; ctx.beginPath(); ctx.ellipse(1815, 760, 50, 9, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = `rgba(230,180,60,${0.7 + 0.3 * Math.sin(t * 2)})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(1785, 762); ctx.lineTo(1800, 772); ctx.lineTo(1795, 784); ctx.moveTo(1830, 764); ctx.lineTo(1838, 778); ctx.stroke();
  // andon lantern
  const fl = 0.85 + 0.15 * noise(t * 3);
  ctx.fillStyle = `rgba(255,226,170,${0.9 * fl})`; ctx.fillRect(160, 700, 70, 120);
  ctx.strokeStyle = '#1d1814'; ctx.lineWidth = 4; ctx.strokeRect(160, 700, 70, 120);
  rgl(ctx, 195, 760, 380, 'rgba(255,190,110,0.4)', fl);
};

// ============================================================ Peru: woven grid
const PC = { red: '#c0392b', orange: '#e67e22', mag: '#b0306a', gold: '#f2b53a', green: '#1f6b3a', deep: '#2a1f3d', cream: '#f3e3c3', sky: '#7fb6e6', pale: '#d8ecf5', dirt: '#9a6b3c', dirt2: '#b9844a', dry: '#c9a36a' };
const PG = 8, PWc = W / PG, PHc = Math.ceil(H / PG);
let peruCan = null;
const peBack = (ctx, t, o) => {
  if (!peruCan) peruCan = mk(PWc, PHc);
  const c = peruCan.getContext('2d');
  const px = (x, y, col) => { c.fillStyle = col; c.fillRect(x, y, 1, 1); };
  // sky bands (hard, dry)
  for (let y = 0; y < 72; y++) { c.fillStyle = y < 16 ? '#5e9bd8' : y < 34 ? '#7fb6e6' : y < 54 ? '#a8cfee' : '#cfe4ef'; c.fillRect(0, y, PWc, 1); }
  // sun
  for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) if (x * x + y * y <= 49) px(200 + x, 18 + y, (x + y) % 3 ? PC.gold : '#ffd36a');
  // clouds that do not rain (drifting)
  for (let i = 0; i < 3; i++) { const cx = Math.floor(((i * 90 + t * 1.6) % 300) - 30), cy = 20 + i * 9; c.fillStyle = '#f4f8fb'; c.fillRect(cx, cy, 18, 3); c.fillRect(cx + 4, cy - 2, 10, 2); }
  // mountains, stepped
  for (let x = 0; x < PWc; x++) {
    const h1 = Math.floor(30 + 18 * Math.abs(Math.sin(x / 23)) + 8 * hash(Math.floor(x / 4)));
    for (let y = 72 - h1 + 30; y < 74; y++) px(x, y, (x + y) % 6 === 0 ? '#3c2f58' : PC.deep);
    const h2 = Math.floor(14 + 10 * Math.abs(Math.sin(x / 15 + 2)));
    for (let y = 74 - h2; y < 76; y++) px(x, y, (x * 3 + y) % 7 === 0 ? '#2d5a3a' : PC.green);
  }
  // fields: furrows, mostly dry
  for (let y = 76; y < PHc; y++) {
    const row = y - 76;
    for (let x = 0; x < PWc; x++) {
      let col = row % 4 < 2 ? PC.dirt : PC.dirt2;
      if (row % 4 === 1 && (x + row * 3) % 9 === 0) col = o.dry > 0.5 && hash(x + y * 7) < o.dry ? PC.dry : '#4f8a3a';
      px(x, y, col);
    }
  }
  // dry cracks spreading
  if (o.dry > 0) {
    for (let k = 0; k < 14; k++) {
      let x = Math.floor(hash(k) * PWc), y = 90 + Math.floor(hash(k * 3) * 40);
      const len = Math.floor(o.dry * 18);
      for (let s = 0; s < len; s++) { px(x, y, '#5a3a1c'); x += hash(k * 13 + s) < 0.5 ? 1 : -1; y += hash(k * 17 + s) < 0.4 ? 1 : 0; }
    }
  }
  // adobe house with a red door on the left
  c.fillStyle = '#c58b5a'; c.fillRect(8, 70, 46, 34); c.fillStyle = '#8a5a34'; c.fillRect(4, 66, 54, 5);
  c.fillStyle = PC.red; c.fillRect(24, 86, 12, 18); c.fillStyle = PC.gold; c.fillRect(29, 94, 2, 2);
  // tocapu border at the top
  const motif = [PC.red, PC.orange, PC.mag, PC.gold, PC.green];
  for (let x = 0; x < PWc; x += 6) {
    const m = (x / 6) % 5, col = motif[m];
    for (let yy = 0; yy < 5; yy++) for (let xx = 0; xx < 6; xx++) {
      const on = m === 0 ? (xx + yy) % 2 === 0 : m === 1 ? (xx === 2 || yy === 2) : m === 2 ? Math.abs(xx - 2.5) + Math.abs(yy - 2) < 2.6 : m === 3 ? (xx % 3 === 0) : (yy % 2 === 0);
      px(x + xx, yy, on ? col : PC.deep);
    }
  }
  // dust from Killa's kick
  if (o.dust >= 0 && o.dust < 2) {
    const u = o.dust / 2;
    for (let i = 0; i < 16; i++) { const dx = Math.floor((hash(i) - 0.3) * 30 * u), dy = -Math.floor(hash(i * 3) * 14 * u); if (hash(i * 9) > u) px(176 + dx, 112 + dy, '#d9b98a'); }
  }
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(peruCan, 0, 0, PWc * PG, PHc * PG); ctx.restore();
  // faint weave lines
  ctx.save(); ctx.globalAlpha = 0.08; ctx.fillStyle = '#000';
  for (let x = 0; x < W; x += PG) ctx.fillRect(x, 0, 1, H);
  ctx.restore();
};

// ============================================================ Korea: hanji paper layers
function koStatic(c) {
  const R = rng(31);
  c.fillStyle = '#3a3552'; c.fillRect(0, 0, W, H);
  // hanji fibres
  for (let i = 0; i < 2400; i++) { c.strokeStyle = `rgba(255,240,230,${R() * 0.06})`; c.lineWidth = 1; const x = R() * W, y = R() * H, a = R() * TAU, l = 6 + R() * 20; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  // window opening
  c.clearRect(300, 110, 1320, 540);
  // window frame (paper strips)
  c.fillStyle = '#e8dcc8'; c.fillRect(290, 100, 1340, 18); c.fillRect(290, 640, 1340, 22); c.fillRect(290, 100, 18, 560); c.fillRect(1612, 100, 18, 560); c.fillRect(952, 100, 14, 560);
  // floor: ondol paper (warm yellow)
  c.fillStyle = '#c9a86a'; c.fillRect(0, 870, W, H - 870);
  for (let x = 0; x < W; x += 160) { c.fillStyle = 'rgba(120,90,50,0.18)'; c.fillRect(x, 870, 2, H); }
  // armchair (paper cut shapes)
  c.fillStyle = '#7d6aa0'; c.beginPath(); c.roundRect(240, 560, 380, 330, 40); c.fill();
  c.fillStyle = '#9a86bd'; c.beginPath(); c.roundRect(280, 720, 300, 90, 24); c.fill();
  c.fillStyle = 'rgba(30,20,50,0.3)'; c.fillRect(250, 880, 360, 14);
  // low table
  c.fillStyle = '#8a5a3a'; c.fillRect(1180, 820, 300, 22); c.fillRect(1200, 842, 16, 46); c.fillRect(1444, 842, 16, 46);
}
const KO_LAYERS = (() => {
  const R = rng(41), L = [];
  const cols = [['#cbb9e6', '#e9dcf4'], ['#a9b6e0', '#d4dcf3'], ['#8d97c6', '#b9c0e2']];
  for (let d = 0; d < 3; d++) {
    const towers = [];
    for (let x = 260; x < 1700; x += 70 + R() * 90) towers.push({ x, w: 60 + R() * 80, h: 160 + R() * 300 - d * 40, lit: [] });
    for (const tw of towers) for (let k = 0; k < 10; k++) tw.lit.push([R(), R(), R()]);
    L.push({ d, col: cols[d], towers });
  }
  return L;
})();
const koBack = (ctx, t, o) => {
  // the night city in stacked paper layers (parallax sway)
  ctx.save(); ctx.beginPath(); ctx.rect(300, 110, 1320, 540); ctx.clip();
  const sky = ctx.createLinearGradient(0, 110, 0, 650); sky.addColorStop(0, '#1a1838'); sky.addColorStop(1, '#4a3d6e');
  ctx.fillStyle = sky; ctx.fillRect(300, 110, 1320, 540);
  for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,250,240,${0.3 + 0.4 * Math.sin(t * 2 + i)})`; ctx.fillRect(320 + hash(i) * 1280, 130 + hash(i * 5) * 160, 2, 2); }
  for (const L of KO_LAYERS) {
    const sway = Math.sin(t * 0.3 + L.d) * (12 - L.d * 3);
    for (const tw of L.towers) {
      const x = tw.x + sway, top = 650 - tw.h;
      ctx.fillStyle = 'rgba(20,10,40,0.25)'; ctx.fillRect(x + 6, top + 6, tw.w, tw.h);
      const g = ctx.createLinearGradient(0, top, 0, 650); g.addColorStop(0, L.col[1]); g.addColorStop(1, L.col[0]);
      ctx.globalAlpha = 0.55 + L.d * 0.15; ctx.fillStyle = g; ctx.fillRect(x, top, tw.w, tw.h); ctx.globalAlpha = 1;
      for (const [a, b, c] of tw.lit) { const on = Math.sin(t * 0.4 + c * 40) > 0.2; if (!on) continue; ctx.fillStyle = 'rgba(255,230,160,0.8)'; ctx.fillRect(x + 6 + a * (tw.w - 16), top + 10 + b * (tw.h - 30), 6, 8); }
    }
  }
  // the one window that stays lit at the top of the tallest tower (Do-hyun's)
  rgl(ctx, 1420, 230, 70, 'rgba(255,230,160,0.8)', 0.8 + 0.2 * Math.sin(t * 2)); ctx.fillStyle = '#fff2c8'; ctx.fillRect(1412, 222, 16, 18);
  // a closed door slides over the sky
  if (o.door > 0) {
    const dx = lerp(1640, 300, o.door);
    ctx.fillStyle = '#5b4a3a'; ctx.fillRect(dx, 110, 1320, 540);
    ctx.strokeStyle = '#3a2c20'; ctx.lineWidth = 10;
    for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) ctx.strokeRect(dx + 120 + k * 560, 150 + j * 250, 520, 220);
    ctx.fillStyle = '#c9a85a'; ctx.beginPath(); ctx.arc(dx + 80, 380, 16, 0, TAU); ctx.fill();
  }
  ctx.restore();
  ctx.drawImage(once('ko', koStatic), 0, 0);
  // drifting paper flecks
  for (let i = 0; i < 24; i++) { const x = (hash(i) * W + t * 10 * (0.5 + hash(i * 2))) % W, y = (hash(i * 3) * 800 + t * 6) % 860; ctx.fillStyle = 'rgba(250,240,255,0.25)'; ctx.fillRect(x, y, 4, 3); }
};

// ============================================================ France: impressionist dabs
function frColor(x, y, R) {
  // the view through the big window
  if (x > 520 && x < 1400 && y > 100 && y < 620) {
    const sg = y / 620;
    let c = [30 + sg * 40, 40 + sg * 50, 100 + sg * 60];
    // Sacre-Coeur: white domes on the hill
    const dx = x - 960, dome = (cx, cy, r) => (x - cx) ** 2 + ((y - cy) * 1.3) ** 2 < r * r;
    if (dome(960, 300, 70) || dome(880, 340, 38) || dome(1040, 340, 38) || (Math.abs(dx) < 120 && y > 330 && y < 430) || (Math.abs(dx) < 10 && y > 200 && y < 240)) c = [235, 232, 222];
    else if (y > 420) { // rooftops, zinc blue grey, with lamplit windows
      c = [70 + R() * 30, 80 + R() * 30, 110 + R() * 30];
      if (R() < 0.08) c = [255, 200, 110];
      if (y < 470 && R() < 0.2) c = [190, 90, 60];
    }
    return c;
  }
  if (y > 640 && y < 820 && x > 560 && x < 1360) return [150 + R() * 40, 40, 60]; // red sofa
  if (y >= 820) return [110 + R() * 30, 70 + R() * 20, 40]; // wood floor
  return [70 + R() * 30, 60 + R() * 20, 80 + R() * 30]; // room walls in the evening
}
function frStatic(c) {
  const R = rng(51);
  c.fillStyle = '#2a2236'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 16000; i++) {
    const x = R() * W, y = R() * H, col = frColor(x, y, R);
    c.fillStyle = `rgb(${col[0] | 0},${col[1] | 0},${col[2] | 0})`;
    c.save(); c.translate(x, y); c.rotate(R() * Math.PI); c.beginPath(); c.ellipse(0, 0, 7 + R() * 6, 4 + R() * 3, 0, 0, TAU); c.fill(); c.restore();
  }
  // window frame dabs
  c.fillStyle = '#e9dcc0';
  for (let k = 0; k < 900; k++) {
    const side = k % 4, u = R();
    const x = side === 0 ? 520 : side === 1 ? 1400 : 520 + u * 880, y = side < 2 ? 100 + u * 520 : side === 2 ? 100 : 620;
    c.beginPath(); c.ellipse(x + (R() - 0.5) * 12, y + (R() - 0.5) * 12, 8, 4, R() * 3, 0, TAU); c.fill();
  }
  for (let k = 0; k < 300; k++) { c.beginPath(); c.ellipse(960 + (R() - 0.5) * 10, 100 + R() * 520, 7, 4, R() * 3, 0, TAU); c.fill(); }
}
const frBack = (ctx, t, o) => {
  ctx.drawImage(once('fr', frStatic), 0, 0);
  // the view swiped away by MORE: a blue screen slides over the window
  if (o.swipe > 0) {
    ctx.save(); ctx.beginPath(); ctx.rect(530, 110, 860, 500); ctx.clip();
    const x = lerp(1400, 530, clamp(o.swipe));
    const g = ctx.createLinearGradient(x, 0, x + 860, 0); g.addColorStop(0, '#3a5cff'); g.addColorStop(1, '#8a48e0');
    ctx.fillStyle = g; ctx.fillRect(x, 110, 860, 500);
    for (let i = 0; i < 10; i++) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x + 60, 140 + i * 46, 300 + hash(i) * 300, 14); }
    ctx.restore();
  }
  // shimmering dabs: the lights of Paris twinkle, the lamp breathes
  ctx.save();
  for (let i = 0; i < 380; i++) {
    const x = 530 + hash(i) * 860, y = 110 + hash(i * 3) * 500;
    if (o.swipe > 0 && x > lerp(1400, 530, clamp(o.swipe))) continue;
    const a = 0.5 + 0.5 * Math.sin(t * (1 + hash(i * 7) * 3) + i);
    const warm = hash(i * 11) < 0.35;
    ctx.fillStyle = warm ? `rgba(255,205,120,${0.55 * a})` : `rgba(160,180,255,${0.35 * a})`;
    ctx.beginPath(); ctx.ellipse(x, y, 6, 3.5, hash(i * 13) * 3 + t * 0.2, 0, TAU); ctx.fill();
  }
  ctx.restore();
  // lamp
  const fl = 0.9 + 0.1 * Math.sin(t * 2.3);
  for (let i = 0; i < 40; i++) { const a = hash(i) * TAU, r = 20 + hash(i * 3) * 60; ctx.fillStyle = `rgba(255,${190 + hash(i) * 50 | 0},110,${0.5 * fl})`; ctx.beginPath(); ctx.ellipse(1690 + Math.cos(a + t * 0.3) * r, 440 + Math.sin(a + t * 0.3) * r * 0.6, 8, 4, a, 0, TAU); ctx.fill(); }
  rgl(ctx, 1690, 440, 380, 'rgba(255,190,110,0.4)', fl);
  ctx.fillStyle = '#3a2a20'; ctx.fillRect(1684, 480, 12, 400);
};

// ============================================================ Israel: papercut on deep blue
const GOLD = '#e8c36a', NAVY = '#12204e';
function ilStatic(c) {
  c.fillStyle = NAVY; c.fillRect(0, 0, W, H);
  // the window: Jerusalem at night in gold paper
  c.fillStyle = '#0a1438'; c.beginPath(); c.moveTo(760, 560); c.lineTo(760, 260); c.arc(960, 260, 200, Math.PI, 0); c.lineTo(1160, 560); c.closePath(); c.fill();
  c.save(); c.clip();
  c.fillStyle = '#b8954a';
  c.beginPath(); c.moveTo(760, 560); for (let x = 760; x <= 1160; x += 20) c.lineTo(x, 470 - 30 * Math.abs(Math.sin(x / 37)) - (Math.abs(x - 960) < 40 ? 50 : 0)); c.lineTo(1160, 560); c.fill();
  c.fillStyle = GOLD; c.beginPath(); c.arc(960, 420, 40, Math.PI, 0); c.fill(); c.fillRect(915, 418, 90, 40);
  c.restore();
  c.strokeStyle = GOLD; c.lineWidth = 8; c.beginPath(); c.moveTo(760, 560); c.lineTo(760, 260); c.arc(960, 260, 200, Math.PI, 0); c.lineTo(1160, 560); c.stroke();
  // symmetric papercut borders: a valance of arches and circles, side columns of vines
  c.fillStyle = GOLD;
  const sym = (fn) => { fn(1); c.save(); c.translate(W, 0); c.scale(-1, 1); fn(-1); c.restore(); };
  sym(() => {
    c.fillRect(0, 0, 960, 40);
    for (let x = 0; x < 960; x += 80) { c.beginPath(); c.arc(x + 40, 40, 40, 0, Math.PI); c.fill(); }
    c.fillStyle = NAVY; for (let x = 0; x < 960; x += 80) { c.beginPath(); c.arc(x + 40, 40, 16, 0, TAU); c.fill(); c.beginPath(); c.arc(x + 40, 16, 6, 0, TAU); c.fill(); }
    c.fillStyle = GOLD;
    c.fillRect(0, 0, 70, H);
    for (let y = 120; y < 860; y += 90) {
      c.beginPath(); c.ellipse(110, y, 26, 12, 0.6, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(110, y + 45, 26, 12, -0.6, 0, TAU); c.fill();
      c.beginPath(); c.arc(84, y + 22, 10, 0, TAU); c.fill();
    }
    c.fillStyle = NAVY; for (let y = 60; y < H; y += 60) { c.beginPath(); c.arc(35, y, 14, 0, TAU); c.fill(); c.fillRect(31, y + 18, 8, 22); }
    c.fillStyle = GOLD;
  });
  // floor
  c.fillStyle = '#0c1640'; c.fillRect(0, 890, W, H - 890);
}
function ilTable(c) {
  // long table, white cloth with a lace hem (papercut)
  c.fillStyle = '#f6ecd4'; c.fillRect(260, 640, 1400, 150);
  c.fillStyle = NAVY; for (let x = 280; x < 1660; x += 40) { c.beginPath(); c.arc(x, 790, 14, Math.PI, 0); c.fill(); c.beginPath(); c.arc(x, 760, 5, 0, TAU); c.fill(); }
  c.fillStyle = '#d8c39a'; c.fillRect(300, 790, 24, 110); c.fillRect(1596, 790, 24, 110);
  // challah under its embroidered cover
  c.fillStyle = '#7a2a3a'; c.beginPath(); c.roundRect(1080, 584, 180, 60, 20); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 3; c.beginPath(); c.roundRect(1088, 592, 164, 44, 14); c.stroke();
  for (let i = 0; i < 6; i++) { c.fillStyle = GOLD; c.beginPath(); c.arc(1106 + i * 26, 614, 5, 0, TAU); c.fill(); }
  // wine cup
  c.fillStyle = '#c9a14a'; c.beginPath(); c.moveTo(660, 590); c.lineTo(700, 590); c.lineTo(690, 620); c.lineTo(670, 620); c.closePath(); c.fill(); c.fillRect(677, 620, 6, 18); c.fillRect(664, 636, 32, 6);
  // candlesticks
  for (const x of [880, 1000]) { c.fillStyle = GOLD; c.fillRect(x - 6, 560, 12, 80); c.fillRect(x - 20, 632, 40, 10); c.fillStyle = '#fbf3df'; c.fillRect(x - 7, 500, 14, 62); }
}
const ilBack = (ctx, t, o) => {
  ctx.drawImage(once('il', ilStatic), 0, 0);
  for (let i = 0; i < 30; i++) { const x = 780 + hash(i) * 360, y = 90 + hash(i * 3) * 300; if ((x - 960) ** 2 + (y - 300) ** 2 > 200 * 200 && y < 260) continue; ctx.fillStyle = `rgba(255,236,180,${0.3 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2 + i))})`; ctx.fillRect(x, y, 2, 2); }
};
const ilFront = (ctx, t, o) => {
  ctx.translate(0, 90); // the table sits low so seated children show above it
  ctx.drawImage(once('ilTable', ilTable), 0, 0);
  for (const [i, x] of [880, 1000].entries()) {
    const fl = 1 + 0.18 * Math.sin(t * 11 + i * 2) + 0.1 * noise(t * 5 + i);
    ctx.fillStyle = '#ffcf5a'; ctx.beginPath(); ctx.ellipse(x + Math.sin(t * 3 + i) * 1.5, 486, 7, 14 * fl, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.ellipse(x, 490, 3, 6 * fl, 0, 0, TAU); ctx.fill();
    rgl(ctx, x, 486, 260, 'rgba(255,200,100,0.45)', fl * 0.9);
  }
};

const ROOMS = {
  us: { back: usBack, front: usFront }, brazil: { back: brBack, front: brFront }, oman: { back: omBack }, japan: { back: jpBack },
  peru: { back: peBack }, korea: { back: koBack }, france: { back: frBack }, israel: { back: ilBack, front: ilFront },
};
