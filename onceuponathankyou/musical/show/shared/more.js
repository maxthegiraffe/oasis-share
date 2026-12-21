// MORE, the showman who lives in every glowing screen: silver hair slicked back, white gloves, a tailcoat that
// glows like a phone lock screen (deep blue to violet, flecked with notification dots), a cane topped with a
// little bell. Glitch neon: scanlines, RGB split, notification pings.
//
//   drawMore(ctx, { x, y, scale, t, talk, glitch, suitOn })
//     x, y     his feet, in ctx units
//     scale    1 = about 480 units tall
//     t        seconds (pure: the same t always draws the same frame)
//     talk     0..1 mouth open (pass stage.amp("more", t)); his gestures follow it too
//     glitch   0..1: 0 clean; adds scanlines, RGB split, torn slices and flicker; 1 = flickering out
//     suitOn   true: the glowing suit. false: the end of the show, just a man in plain clothes

const TAU = Math.PI * 2
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
const lerp = (a, b, k) => a + (b - a) * k
function hash(n, s = 0) {
  let h = Math.imul((n | 0) ^ Math.imul(s | 0, 0x9e3779b1), 0x85ebca6b)
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

const DOT_COLORS = ['#41ff96', '#ff4fd8', '#3de3ff', '#ffffff', '#ffd23d', '#ff5a5a']
// notification dots on the coat (torso and tails), in local units; clipped to the coat
const DOTS = []
for (let i = 0; i < 46; i++) DOTS.push({ x: (hash(i, 1) - 0.5) * 150, y: -372 + hash(i, 2) * 285, c: DOT_COLORS[i % DOT_COLORS.length], p: hash(i, 3) })
const STARS = []
for (let i = 0; i < 70; i++) STARS.push({ x: (hash(i, 4) - 0.5) * 160, y: -380 + hash(i, 5) * 300, r: 0.6 + hash(i, 6) * 1.2 })

function blink(t) {
  const P = 3.7, k = Math.floor(t / P), at = k * P + 0.5 + hash(k, 21) * 2.4
  const d = Math.abs(t - at)
  return d < 0.08 ? 1 - d / 0.08 : 0
}

function suitFill(ctx, t) {
  const g = ctx.createLinearGradient(-60, -380, 70, -90)
  g.addColorStop(0, '#0d1d78')
  g.addColorStop(0.45, '#2a2fb8')
  g.addColorStop(0.75, '#6a2ad0')
  g.addColorStop(1, '#a43ce8')
  return g
}

// Poses from talk and t: the extended (cane) arm lifts while he talks.
function pose(t, talk) {
  const lift = 0.35 * talk + 0.18 * Math.sin(t * 0.9) + 0.1 * Math.sin(t * 2.3) * talk
  const sway = Math.sin(t * 0.8) * 4
  return { lift, sway, tilt: Math.sin(t * 0.8 + 0.6) * 0.05 + talk * 0.03 * Math.sin(t * 5) }
}

function limb(ctx, pts, w, style) {
  ctx.strokeStyle = style
  ctx.lineWidth = w
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(pts[0].x, pts[0].y)
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y)
  ctx.stroke()
}

function glove(ctx, x, y, a, color, outline) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(a)
  ctx.fillStyle = color
  ctx.strokeStyle = outline
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.ellipse(5, -8, 6, 4, -0.6, 0, TAU)  // thumb: a simple mitten, no fingers to count
  ctx.fill()
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(0, 0, 13, 10, 0, 0, TAU)
  ctx.fill()
  ctx.stroke()
  ctx.restore()
}

function drawFigure(ctx, t, talk, suitOn) {
  const P = pose(t, talk)
  const sk = '#f1c7a6', skD = '#c98d6c'
  ctx.lineJoin = 'round'

  // floor glow
  if (suitOn) {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 120)
    g.addColorStop(0, 'rgba(140,90,255,0.35)')
    g.addColorStop(1, 'rgba(140,90,255,0)')
    ctx.save(); ctx.scale(1, 0.2); ctx.fillStyle = g; ctx.fillRect(-120, -120, 240, 240); ctx.restore()
  }

  ctx.save()
  ctx.translate(0, 0)
  ctx.rotate(P.sway * 0.003)

  // ---- tails (behind the legs)
  const coat = new Path2D()
  if (suitOn) {
    const tf = Math.sin(t * 1.4) * 4
    const tails = new Path2D()
    tails.moveTo(-40, -232)
    tails.quadraticCurveTo(-62, -170, -60 + tf, -92)
    tails.lineTo(-24, -150)
    tails.lineTo(0, -214)
    tails.lineTo(24, -150)
    tails.lineTo(60 + tf, -92)
    tails.quadraticCurveTo(62, -170, 40, -232)
    tails.closePath()
    coat.addPath(tails)
  }

  // ---- legs and shoes
  const trouser = suitOn ? '#0c0d1c' : '#5a4e45'
  limb(ctx, [{ x: -16, y: -222 }, { x: -20, y: -110 }, { x: -24, y: -14 }], 27, trouser)
  limb(ctx, [{ x: 16, y: -222 }, { x: 20, y: -110 }, { x: 26, y: -14 }], 27, trouser)
  if (suitOn) {
    ctx.strokeStyle = 'rgba(160,170,220,0.35)'
    ctx.lineWidth = 2
    ctx.beginPath(); ctx.moveTo(-26, -200); ctx.lineTo(-32, -18); ctx.moveTo(28, -200); ctx.lineTo(34, -18); ctx.stroke()
  }
  ctx.fillStyle = suitOn ? '#08080c' : '#3a2a20'
  for (const [fx, d] of [[-28, -1], [30, 1]]) {
    ctx.beginPath()
    ctx.ellipse(fx + d * 8, -7, 24, 9, 0, 0, TAU)
    ctx.fill()
  }
  ctx.fillStyle = 'rgba(255,255,255,0.35)'
  ctx.fillRect(-42, -12, 10, 2); ctx.fillRect(34, -12, 10, 2)

  // ---- torso
  const torso = new Path2D()
  torso.moveTo(-58, -356)
  torso.quadraticCurveTo(-64, -300, -40, -226)
  torso.lineTo(40, -226)
  torso.quadraticCurveTo(64, -300, 58, -356)
  torso.quadraticCurveTo(0, -372, -58, -356)
  torso.closePath()
  coat.addPath(torso)

  if (suitOn) {
    // the lock-screen coat: gradient, stars, a slow sheen, notification dots
    ctx.save()
    ctx.clip(coat)
    ctx.fillStyle = suitFill(ctx, t)
    ctx.fillRect(-80, -390, 160, 310)
    ctx.fillStyle = 'rgba(255,255,255,0.7)'
    for (const s of STARS) { ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 2 + s.x); ctx.fillRect(s.x, s.y, s.r, s.r) }
    ctx.globalAlpha = 1
    const sh = ((t * 0.12) % 1) * 400 - 200
    const sg = ctx.createLinearGradient(sh - 40, -380, sh + 40, -100)
    sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(200,220,255,0.18)'); sg.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = sg
    ctx.fillRect(-80, -390, 160, 310)
    for (let i = 0; i < DOTS.length; i++) {
      const d = DOTS[i]
      const on = hash(Math.floor(t * 0.8 + d.p * 7), i) > 0.3
      if (!on) continue
      ctx.fillStyle = d.c
      ctx.shadowColor = d.c
      ctx.shadowBlur = 8
      ctx.beginPath()
      ctx.roundRect(d.x - 3.5, d.y - 3.5, 7, 7, 2)
      ctx.fill()
    }
    ctx.shadowBlur = 0
    ctx.restore()
    // neon edge
    ctx.save()
    ctx.strokeStyle = 'rgba(150,200,255,0.9)'
    ctx.shadowColor = '#7f6bff'
    ctx.shadowBlur = 14
    ctx.lineWidth = 2
    ctx.stroke(coat)
    ctx.restore()
  } else {
    ctx.fillStyle = '#7b828c'
    ctx.fill(torso)
    ctx.strokeStyle = 'rgba(40,44,52,0.5)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    for (let y = -340; y < -232; y += 12) { ctx.moveTo(-50, y); ctx.quadraticCurveTo(0, y + 4, 50, y) }
    ctx.stroke()
    ctx.stroke(torso)
    // knit hem
    ctx.fillStyle = '#6a7079'
    ctx.fillRect(-42, -240, 84, 14)
  }

  // ---- shirt, vest, lapels, bow tie
  if (suitOn) {
    ctx.fillStyle = '#eef0f6'
    ctx.beginPath()
    ctx.moveTo(-24, -358); ctx.lineTo(24, -358); ctx.lineTo(28, -232); ctx.lineTo(0, -214); ctx.lineTo(-28, -232); ctx.closePath()
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.beginPath(); ctx.moveTo(-11, -360); ctx.lineTo(11, -360); ctx.lineTo(0, -318); ctx.closePath(); ctx.fill()
    ctx.strokeStyle = 'rgba(120,130,160,0.6)'; ctx.lineWidth = 1.2
    ctx.beginPath(); ctx.moveTo(-11, -360); ctx.lineTo(0, -318); ctx.lineTo(11, -360); ctx.moveTo(0, -318); ctx.lineTo(0, -216); ctx.stroke()
    ctx.fillStyle = '#c9ccd8'
    for (const by of [-300, -276, -252]) { ctx.beginPath(); ctx.arc(0, by, 2.6, 0, TAU); ctx.fill() }
    // lapels (satin, darker)
    ctx.fillStyle = '#140d3a'
    for (const sx of [-1, 1]) {
      ctx.beginPath()
      ctx.moveTo(sx * 13, -362); ctx.lineTo(sx * 30, -358); ctx.lineTo(sx * 36, -322); ctx.lineTo(sx * 24, -318); ctx.lineTo(sx * 28, -268); ctx.lineTo(sx * 22, -262)
      ctx.closePath(); ctx.fill()
    }
    // bow tie
    ctx.fillStyle = '#0a0a10'
    ctx.beginPath()
    ctx.moveTo(0, -360); ctx.lineTo(-16, -368); ctx.lineTo(-16, -352); ctx.closePath()
    ctx.moveTo(0, -360); ctx.lineTo(16, -368); ctx.lineTo(16, -352); ctx.closePath()
    ctx.fill()
    ctx.fillRect(-4, -364, 8, 8)
  } else {
    // a plain shirt collar
    ctx.fillStyle = '#e8e2d6'
    ctx.beginPath(); ctx.moveTo(-14, -366); ctx.lineTo(0, -348); ctx.lineTo(14, -366); ctx.lineTo(8, -356); ctx.lineTo(0, -352); ctx.lineTo(-8, -356); ctx.closePath(); ctx.fill()
  }

  // ---- arms
  const sleeve = suitOn ? suitFill(ctx, t) : '#7b828c'
  const handColor = suitOn ? '#ffffff' : sk
  const handLine = suitOn ? 'rgba(150,160,200,0.9)' : skD
  // his left arm (our right): hand on heart
  const sL = { x: 52, y: -348 }, eL = { x: 70, y: -292 + Math.sin(t * 0.9) * 2 }, hL = { x: 18, y: -314 + Math.sin(t * 0.9) * 2 }
  // his right arm (our left): out to the side holding the cane, lifting as he talks
  const lift = P.lift
  const sR = { x: -52, y: -348 }
  const eR = suitOn ? { x: -96, y: -318 - lift * 22 } : { x: -66, y: -290 }
  const hR = suitOn ? { x: -144, y: -300 - lift * 60 } : { x: -62, y: -230 + Math.sin(t * 1.1) * 3 }

  if (suitOn) {
    // cane, held near its top, swinging gently; the bell hangs from its far end
    const ca = -0.2 - lift * 0.5 + Math.sin(t * 0.7) * 0.08
    const ux = -Math.cos(ca), uy = Math.sin(ca)
    const end = { x: hR.x + ux * 92, y: hR.y + uy * 92 }
    const butt = { x: hR.x - ux * 48, y: hR.y - uy * 48 }
    limb(ctx, [butt, end], 6, '#121218')
    ctx.strokeStyle = 'rgba(200,210,255,0.5)'; ctx.lineWidth = 1.5
    ctx.beginPath(); ctx.moveTo(butt.x, butt.y - 2); ctx.lineTo(end.x, end.y - 2); ctx.stroke()
    ctx.fillStyle = '#d8dde8'
    ctx.beginPath(); ctx.arc(end.x, end.y, 5, 0, TAU); ctx.fill()
    // the bell: a pendulum, ringing (with a ping) when he talks
    const swing = Math.sin(t * 2.6) * 0.3 + talk * Math.sin(t * 13) * 0.25
    ctx.save()
    ctx.translate(end.x, end.y)
    ctx.rotate(swing)
    ctx.strokeStyle = '#b08a3a'; ctx.lineWidth = 2
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 12); ctx.stroke()
    const bg = ctx.createLinearGradient(-14, 12, 14, 40)
    bg.addColorStop(0, '#fff2b0'); bg.addColorStop(0.5, '#e8b23a'); bg.addColorStop(1, '#8a5a12')
    ctx.fillStyle = bg
    ctx.shadowColor = 'rgba(255,200,80,0.9)'; ctx.shadowBlur = 16
    ctx.beginPath()
    ctx.moveTo(0, 12)
    ctx.bezierCurveTo(12, 12, 12, 26, 16, 36)
    ctx.lineTo(-16, 36)
    ctx.bezierCurveTo(-12, 26, -12, 12, 0, 12)
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.beginPath(); ctx.arc(Math.sin(t * 13) * 3 * talk, 39, 3.5, 0, TAU); ctx.fill()
    ctx.restore()
    if (talk > 0.02) {
      const ring = (t * 1.6) % 1
      ctx.strokeStyle = `rgba(255,220,120,${(0.6 * (1 - ring) * Math.min(1, talk * 2)).toFixed(3)})`
      ctx.lineWidth = 2
      ctx.beginPath(); ctx.arc(end.x, end.y + 26, 18 + ring * 40, Math.PI * 0.8, Math.PI * 2.2); ctx.stroke()
    }
  }
  limb(ctx, [sR, eR, hR], 22, sleeve)
  limb(ctx, [sL, eL, hL], 22, sleeve)
  if (suitOn) {
    ctx.save()
    ctx.shadowColor = '#7f6bff'; ctx.shadowBlur = 10
    for (const [a, b, i0] of [[sR, eR, 0], [eR, hR, 3], [sL, eL, 6], [eL, hL, 9]]) {
      for (let k = 0; k < 2; k++) {
        const u = 0.3 + k * 0.4, c = DOT_COLORS[(i0 + k) % DOT_COLORS.length]
        if (hash(Math.floor(t * 0.8 + u * 5), i0 + k + 100) < 0.35) continue
        ctx.fillStyle = c; ctx.shadowColor = c
        ctx.fillRect(lerp(a.x, b.x, u) - 3, lerp(a.y, b.y, u) - 3 + (k ? 3 : -3), 6, 6)
      }
    }
    ctx.restore()
    // white cuffs
    ctx.fillStyle = '#ffffff'
    for (const [e, h] of [[eR, hR], [eL, hL]]) {
      const ang = Math.atan2(h.y - e.y, h.x - e.x)
      ctx.save(); ctx.translate(lerp(e.x, h.x, 0.84), lerp(e.y, h.y, 0.84)); ctx.rotate(ang); ctx.fillRect(-3, -11, 6, 22); ctx.restore()
    }
  }
  glove(ctx, hR.x, hR.y, suitOn ? Math.PI + 0.3 : Math.PI / 2, handColor, handLine)
  glove(ctx, hL.x, hL.y, Math.PI * 0.9, handColor, handLine)

  // ---- neck and head
  ctx.fillStyle = sk
  ctx.fillRect(-9, -386, 18, 26)
  ctx.save()
  ctx.translate(0, -420)
  ctx.rotate(P.tilt)
  // ears
  ctx.fillStyle = skD
  ctx.beginPath(); ctx.ellipse(-29, 2, 6, 11, 0, 0, TAU); ctx.ellipse(29, 2, 6, 11, 0, 0, TAU); ctx.fill()
  // face: long, with a pointed chin
  ctx.beginPath()
  ctx.moveTo(0, -42)
  ctx.bezierCurveTo(26, -42, 30, -20, 29, 2)
  ctx.bezierCurveTo(28, 26, 18, 40, 0, 46)
  ctx.bezierCurveTo(-18, 40, -28, 26, -29, 2)
  ctx.bezierCurveTo(-30, -20, -26, -42, 0, -42)
  ctx.closePath()
  ctx.fillStyle = sk
  ctx.fill()
  ctx.strokeStyle = skD; ctx.lineWidth = 1.2; ctx.stroke()
  // hair: silver, slicked back (plain clothes: softer, a strand loose)
  const hg = ctx.createLinearGradient(-30, -60, 30, -20)
  hg.addColorStop(0, '#f4f7fb'); hg.addColorStop(0.6, '#c3cad6'); hg.addColorStop(1, '#8e97a6')
  ctx.fillStyle = hg
  ctx.beginPath()
  ctx.moveTo(-30, -4)
  ctx.bezierCurveTo(-34, -40, -18, -66, 8, -66)
  ctx.bezierCurveTo(34, -66, 40, -40, 31, -4)
  ctx.bezierCurveTo(28, -24, 22, -32, 12, -34)
  ctx.bezierCurveTo(0, -30, -20, -30, -26, -22)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = 'rgba(110,120,140,0.7)'
  ctx.lineWidth = 1.3
  ctx.beginPath()
  for (let i = 0; i < 4; i++) { ctx.moveTo(-22 + i * 8, -30 - i); ctx.bezierCurveTo(-14 + i * 8, -52, 8 + i * 6, -60, 30 - i, -30 + i * 4) }
  if (!suitOn) { ctx.moveTo(-6, -36); ctx.quadraticCurveTo(-14, -24, -10, -14) }
  ctx.stroke()
  // brows: one arches up as he talks
  ctx.strokeStyle = '#6b6f78'; ctx.lineWidth = 3.2; ctx.lineCap = 'round'
  const raise = suitOn ? 3 + talk * 5 : 1
  ctx.beginPath()
  ctx.moveTo(-22, -14); ctx.quadraticCurveTo(-13, -20 - raise * 0.5, -5, -16)
  ctx.moveTo(5, -16 - raise * 0.3); ctx.quadraticCurveTo(13, -24 - raise, 22, -16 - raise * 0.4)
  ctx.stroke()
  // eyes: narrow and pleased with himself (open and kind in plain clothes)
  const b = blink(t)
  const open = (suitOn ? 0.55 : 0.85) * (1 - b)
  for (const sx of [-1, 1]) {
    const ex = sx * 12, ey = -6
    ctx.fillStyle = '#ffffff'
    ctx.beginPath(); ctx.ellipse(ex, ey, 6.5, 5 * open + 0.3, 0, 0, TAU); ctx.fill()
    ctx.fillStyle = '#2a2440'
    ctx.beginPath(); ctx.ellipse(ex + 1, ey, 3.6, Math.min(3.6, 5 * open + 0.2), 0, 0, TAU); ctx.fill()
    ctx.strokeStyle = '#4a3a3a'; ctx.lineWidth = 2
    ctx.beginPath(); ctx.moveTo(ex - 7.5, ey - 1); ctx.quadraticCurveTo(ex, ey - 6 * open - 2, ex + 7.5, ey - 1); ctx.stroke()
  }
  // nose
  ctx.strokeStyle = skD; ctx.lineWidth = 1.8
  ctx.beginPath(); ctx.moveTo(1, -4); ctx.quadraticCurveTo(5, 8, 0, 12); ctx.stroke()
  // mouth: a wide showman's grin; talk opens it
  const open2 = clamp(talk) * 13
  const w = suitOn ? 17 : 12
  ctx.beginPath()
  ctx.moveTo(-w, 20)
  ctx.quadraticCurveTo(0, 28, w, 20)
  ctx.quadraticCurveTo(0, 30 + open2 * 1.4, -w, 20)
  ctx.closePath()
  ctx.fillStyle = open2 > 0.5 ? '#5a1c22' : '#8a3a3a'
  ctx.fill()
  if (open2 > 0.5) {
    ctx.save(); ctx.clip()
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-w, 18, w * 2, 6 + open2 * 0.2)
    ctx.restore()
  }
  ctx.strokeStyle = '#7a3030'; ctx.lineWidth = 1.6
  ctx.beginPath(); ctx.moveTo(-w, 20); ctx.quadraticCurveTo(0, 28, w, 20); ctx.stroke()
  // smile creases
  ctx.strokeStyle = 'rgba(160,100,80,0.6)'; ctx.lineWidth = 1.3
  ctx.beginPath(); ctx.moveTo(-w - 3, 14); ctx.quadraticCurveTo(-w - 6, 20, -w - 2, 25); ctx.moveTo(w + 3, 14); ctx.quadraticCurveTo(w + 6, 20, w + 2, 25); ctx.stroke()
  ctx.restore()

  ctx.restore()

  // notification pings: now and then one dot sends out a ring
  if (suitOn) {
    const k = Math.floor(t / 1.7), u = (t / 1.7) % 1
    const d = DOTS[Math.floor(hash(k, 31) * DOTS.length)]
    const px = clamp(d.x, -40, 40), py = clamp(d.y, -350, -240)
    if (u < 0.7) {
      ctx.strokeStyle = d.c
      ctx.globalAlpha = 0.8 * (1 - u / 0.7)
      ctx.lineWidth = 2
      ctx.beginPath(); ctx.arc(px, py, 6 + u * 50, 0, TAU); ctx.stroke()
      ctx.globalAlpha = 1
    }
  }
}

// ---------- glitch compositing ----------

let off = null, tint = null
const BOX = { x: -210, y: -500, w: 400, h: 520 }

export function drawMore(ctx, { x = 0, y = 0, scale = 1, t = 0, talk = 0, glitch = 0, suitOn = true } = {}) {
  talk = clamp(talk)
  glitch = clamp(glitch)
  if (glitch < 0.001) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(scale, scale)
    drawFigure(ctx, t, talk, suitOn)
    ctx.restore()
    return
  }
  // render to an offscreen canvas at the pixel density he'll be shown at
  const m = ctx.getTransform()
  const ps = clamp(scale * Math.hypot(m.a, m.b), 0.2, 2.5)
  const W = Math.ceil(BOX.w * ps), H = Math.ceil(BOX.h * ps)
  if (!off) { off = document.createElement('canvas'); tint = document.createElement('canvas') }
  if (off.width !== W || off.height !== H) { off.width = tint.width = W; off.height = tint.height = H }
  const o = off.getContext('2d')
  o.setTransform(1, 0, 0, 1, 0, 0)
  o.clearRect(0, 0, W, H)
  o.setTransform(ps, 0, 0, ps, -BOX.x * ps, -BOX.y * ps)
  drawFigure(o, t, talk, suitOn)
  // scanlines cut into him
  o.setTransform(1, 0, 0, 1, 0, 0)
  o.globalCompositeOperation = 'destination-out'
  o.fillStyle = `rgba(0,0,0,${(0.15 + 0.45 * glitch).toFixed(3)})`
  const gap = Math.max(2, Math.round(4 * ps))
  for (let yy = 0; yy < H; yy += gap) o.fillRect(0, yy, W, Math.max(1, gap >> 1))
  o.globalCompositeOperation = 'source-over'

  const frame = Math.floor(t * 24)
  // flicker: at full glitch he is mostly gone, with stuttering returns
  const flick = hash(frame, 41)
  const alpha = clamp(1 - glitch * (flick < glitch * 0.6 ? 0.95 : 0.25 * flick))
  const split = (4 + 18 * glitch) * (0.6 + 0.8 * hash(frame, 42))

  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  const dx = BOX.x, dy = BOX.y
  // RGB split: tinted copies added on either side
  const tc = tint.getContext('2d')
  for (const [col, sx] of [['rgb(255,30,80)', -1], ['rgb(30,220,255)', 1]]) {
    tc.globalCompositeOperation = 'source-over'
    tc.clearRect(0, 0, W, H)
    tc.drawImage(off, 0, 0)
    tc.globalCompositeOperation = 'source-in'
    tc.fillStyle = col
    tc.fillRect(0, 0, W, H)
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = alpha * (0.35 + 0.4 * glitch)
    ctx.drawImage(tint, dx + sx * split, dy + sx * split * 0.15, BOX.w, BOX.h)
  }
  ctx.globalCompositeOperation = 'source-over'
  ctx.globalAlpha = alpha
  // torn slices: bands shifted sideways
  const bands = 14
  let yy = 0
  for (let i = 0; i < bands; i++) {
    const h = i === bands - 1 ? H - yy : Math.max(1, Math.round((H / bands) * (0.4 + 1.2 * hash(i, frame))))
    if (h <= 0) break
    const shift = hash(i * 7 + 1, frame) < glitch * 0.55 ? (hash(i, frame + 9) - 0.5) * 70 * glitch : 0
    ctx.drawImage(off, 0, yy, W, Math.min(h, H - yy), dx + shift, dy + yy / ps, BOX.w, Math.min(h, H - yy) / ps)
    yy += h
    if (yy >= H) break
  }
  ctx.restore()
}
