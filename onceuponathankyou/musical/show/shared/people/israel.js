// israel.js: the Jerusalem family, in Jewish papercut.
// Each person is a cut-paper figure: coloured papers laid on a deep blue backing sheet, their clothes pierced with
// small symmetric lace motifs (each person has their own), the whole figure edged in candle gold.
import { rig, buildParts, trace, paintFace, figureBounds, hash, POSES } from './figure-rig.js';

export const palette = {
  blue: '#14214f', deep: '#0d1638', gold: '#e8bd5c', candle: '#ffd98a', ivory: '#f4ead2',
  papers: ['#e8bd5c', '#f4ead2', '#b9465f', '#6f9fd0', '#8b6bb0', '#d79a4a'],
};

export const people = {
  avi: {
    key: 'avi', name: 'Saba Avi', age: 77, H: 402, sex: 'm', old: true, stoop: 0.06, motif: 'star',
    skin: '#f0d2b0', hair: '#ebe6dc', hairStyle: 'balding', beard: 'full', beardColor: '#eeeae2',
    topKind: 'cardigan', top: '#d6a85e', top2: '#c4964c', shirt: '#cfdcef', shirtPat: 'lace', bottom: '#5b5670', shoes: '#3a2c26',
    hat: { kind: 'kippah', color: '#3f74c0', pat: 'kippah' }, acc: ['tzitzit'],
  },
  tamar: {
    key: 'tamar', name: 'Tamar', age: 9, H: 268, kid: true, sex: 'f', motif: 'leaf',
    skin: '#eccaa6', hair: '#3b2519', hairStyle: 'long',
    topKind: 'sweater', top: '#b8649e', topPat: 'lace', bottom: '#4d679f', bottomPat: 'lace', shoes: '#efe4cf',
  },
  eitan: {
    key: 'eitan', name: 'Eitan', age: 7, H: 244, kid: true, sex: 'm', motif: 'drop',
    skin: '#efcfac', hair: '#5a3a22', hairStyle: 'messy',
    topKind: 'shirt', top: '#6fa9d2', topPat: 'lace', bottom: '#3f4c6e', shoes: '#e2d6c0',
    hat: { kind: 'kippah', color: '#e8bd5c', pat: 'kippah' }, acc: ['tzitzit'],
  },
  ima: {
    key: 'ima', name: 'Ima', age: 41, H: 404, sex: 'f', motif: 'flower',
    skin: '#ecc9a3', hair: '#3a261c', hairStyle: 'none',
    topKind: 'sweater', top: '#a83d5a', topPat: 'lace', bottomKind: 'longskirt', bottom: '#a83d5a', bottomPat: 'lace',
    shoes: '#3a2430',
    hat: { kind: 'tichel', color: '#3f8d8a', color2: '#e2b14e', pat: 'lace' },
  },
  abba: {
    key: 'abba', name: 'Abba', age: 44, H: 432, sex: 'm', motif: 'diamond',
    skin: '#e6c29c', hair: '#2e2119', hairStyle: 'short', beard: 'short',
    topKind: 'shirt', top: '#f5efe2', topPat: 'lace', collar: '#ffffff', bottom: '#2c3352', shoes: '#1f1a1a',
    hat: { kind: 'kippah', color: '#26203a', pat: 'kippah' }, acc: ['tzitzit'],
  },
};

export const poses = POSES;

const canv = new Map();
function sheet(key, w, h) {
  let c = canv.get(key);
  if (!c) { c = document.createElement('canvas'); canv.set(key, c); }
  if (c.width < w || c.height < h) { c.width = Math.max(c.width, w, 8); c.height = Math.max(c.height, h, 8); }
  return c;
}

// One lace motif, centred at (x, y), size s. Cut with destination-out.
function motif(g, kind, x, y, s) {
  g.beginPath();
  if (kind === 'star') {               // two crossed triangles
    for (const rot of [0, Math.PI]) {
      for (let i = 0; i < 3; i++) {
        const a = rot - Math.PI / 2 + i * Math.PI * 2 / 3;
        const px = x + Math.cos(a) * s, py = y + Math.sin(a) * s;
        i ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.closePath();
    }
  } else if (kind === 'leaf') {
    g.moveTo(x, y - s); g.quadraticCurveTo(x + s * 0.75, y, x, y + s); g.quadraticCurveTo(x - s * 0.75, y, x, y - s);
  } else if (kind === 'drop') {
    g.moveTo(x, y - s); g.quadraticCurveTo(x + s * 0.8, y + s * 0.2, x, y + s * 0.7); g.quadraticCurveTo(x - s * 0.8, y + s * 0.2, x, y - s);
  } else if (kind === 'flower') {
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4 - Math.PI / 2; g.moveTo(x + Math.cos(a) * s * 0.55 + s * 0.3, y + Math.sin(a) * s * 0.55); g.arc(x + Math.cos(a) * s * 0.55, y + Math.sin(a) * s * 0.55, s * 0.3, 0, 6.2832); }
  } else { // diamond
    g.moveTo(x, y - s); g.lineTo(x + s * 0.6, y); g.lineTo(x, y + s); g.lineTo(x - s * 0.6, y); g.closePath();
  }
  g.fill('nonzero');
}

export function drawPerson(ctx, who, o = {}) {
  const sp = typeof who === 'string' ? people[who] : who;
  if (!sp) return;
  const { x = 0, y = 0, scale = 1, t = 0, talk = 0, pose = 'stand', facing = 1 } = o;
  const r = rig(sp, pose, t, talk);
  const parts = buildParts(r);
  const b = figureBounds(parts, 4);
  const m = ctx.getTransform();
  const k = Math.min(3, Math.max(0.6, Math.hypot(m.a, m.b) * scale));   // sheet px per body unit, crisp at any size
  const W = Math.ceil((b.x1 - b.x0) * k), Hh = Math.ceil((b.y1 - b.y0) * k);

  // backing sheet: the whole silhouette in deep blue
  const back = sheet(sp.key + ':b', W, Hh), gb = back.getContext('2d');
  gb.setTransform(1, 0, 0, 1, 0, 0); gb.clearRect(0, 0, back.width, back.height);
  gb.setTransform(k, 0, 0, k, -b.x0 * k, -b.y0 * k);
  gb.fillStyle = palette.blue;
  for (const p of parts) if (p.pts) { gb.beginPath(); trace(gb, p.pts, p.smooth); gb.fill(); }

  // top sheet: coloured papers, each pierced with this person's motif right after it is laid
  const top = sheet(sp.key + ':t', W, Hh), g = top.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, top.width, top.height);
  g.setTransform(k, 0, 0, k, -b.x0 * k, -b.y0 * k);
  const cx = r.hip[0], s = r.H * (r.kid ? 0.036 : 0.03);
  for (const p of parts) {
    if (p.id === 'FACE') { paintFace(g, r, { ink: palette.blue, blush: 'rgba(214,96,110,0.45)', mouthIn: palette.blue, tongue: '#c25a6a', shine: false, lw: 0.09 }); continue; }
    if (!p.pts) continue;
    g.fillStyle = p.fill;
    g.beginPath(); trace(g, p.pts, p.smooth); g.fill();
    if (p.pat === 'lace' || p.pat === 'kippah') {
      g.save();
      g.beginPath(); trace(g, p.pts, p.smooth); g.clip();
      g.globalCompositeOperation = 'destination-out';
      g.fillStyle = '#000';
      if (p.pat === 'kippah') {
        // a ring of tiny holes round the cap
        const [hx, hy] = r.head;
        for (let i = 0; i < 7; i++) motif(g, 'diamond', hx - r.R * 0.62 + i * r.R * 0.17, hy - r.R * 0.82 + Math.abs(i - 3) * r.R * 0.03, r.R * 0.06);
      } else {
        // mirrored lattice about the body's centre line, so every garment reads symmetric
        const kind = p.id.startsWith('hat') ? 'diamond' : sp.motif;
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (const [px, py] of p.pts) { x0 = Math.min(x0, px); y0 = Math.min(y0, py); x1 = Math.max(x1, px); y1 = Math.max(y1, py); }
        const row = s * 2.1;
        for (let yy = y0 + row * 0.6, j = 0; yy < y1 - row * 0.35; yy += row, j++) {
          for (let i = 0; ; i++) {
            const dx = (i + (j % 2 ? 0.5 : 0)) * s * 2.2;
            if (cx - dx < x0 - s && cx + dx > x1 + s) break;
            const sz = s * (0.42 + 0.1 * ((i + j) % 2));
            if (dx === 0) motif(g, kind, cx, yy, sz);
            else { motif(g, kind, cx - dx, yy, sz); motif(g, kind, cx + dx, yy, sz); }
            // pin-prick dots between the motifs make it lace
            for (const sx of dx === 0 ? [1] : [-1, 1]) {
              g.beginPath(); g.arc(cx + sx * dx + s * 1.1, yy + row * 0.5, s * 0.12, 0, 6.2832); g.fill();
              g.beginPath(); g.arc(cx + sx * dx - s * 1.1, yy + row * 0.5, s * 0.12, 0, 6.2832); g.fill();
            }
            if (i > 40) break;
          }
        }
      }
      g.restore();
    }
  }

  // on stage: candle-gold glow round the silhouette, the blue backing, the pierced papers
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * (facing < 0 ? -1 : 1), scale);
  const flick = 0.8 + 0.2 * Math.sin(t * 7.3 + hash(sp.key) * 9) * Math.sin(t * 3.1);
  ctx.shadowColor = `rgba(255,205,110,${0.75 * flick})`;
  ctx.shadowBlur = 9 * Math.hypot(m.a, m.b) * scale;
  ctx.drawImage(back, 0, 0, W, Hh, b.x0, b.y0, W / k, Hh / k);
  ctx.shadowBlur = 2.5 * Math.hypot(m.a, m.b) * scale;
  ctx.shadowColor = palette.gold;
  ctx.drawImage(back, 0, 0, W, Hh, b.x0, b.y0, W / k, Hh / k);
  ctx.shadowColor = 'transparent';
  ctx.drawImage(top, 0, 0, W, Hh, b.x0, b.y0, W / k, Hh / k);
  ctx.restore();
}

export default { people, palette, poses, drawPerson };
