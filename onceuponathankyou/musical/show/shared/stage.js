// The stage harness every scene uses: time, cues, 1920x1080 letterboxed scaling, captions and,
// when a scene is opened on its own, a small player (play/pause + scrub bar).
//
//   const stage = await createStage({ scene: 4, canvas: true })   // loads ../../cues/04.json
//   stage.onFrame(t => render(t))
//
// Time comes from the parent player ({type: "musical:t", t, playing} posted every frame) when the page is in
// its iframe, or from the stage's own clock when the page is opened alone. Every scene must be a pure
// function of t. See ../README.md for the whole contract.
//
// URL params (standalone): ?t=30 seeks, ?play=0 starts paused, ?loop=1 loops, ?captions=0 hides captions,
// ?embed=1 forces "follow the parent" mode.

export const WIDTH = 1920
export const HEIGHT = 1080

// Display names for caption speaker labels. A cue line may carry its own `name` to override.
const NAMES = {
  narrator: 'Narrator', gigi: 'Gigi', more: 'MORE', walt: 'Grandpa Walt', maisie: 'Maisie', luke: 'Luke',
  mom: 'Mom', june: 'Grandma June', bia: 'Bia', davi: 'Davi', mae: 'Mãe', seujorge: 'Seu Jorge',
  cida: 'Dona Cida', beto: 'Tio Beto', salim: 'Jaddi Salim', hamad: 'Hamad', mariam: 'Mariam',
  fumiko: 'Obaachan Fumiko', hana: 'Hana', rosa: 'Abuela Rosa', killa: 'Killa', inti: 'Inti',
  minho: 'Harabeoji Min-ho', jun: 'Jun', seoyeon: 'Seo-yeon', lea: 'Léa', theo: 'Théo',
  odette: 'Madame Odette', avi: 'Saba Avi', tamar: 'Tamar', eitan: 'Eitan', ima: 'Ima', abba: 'Abba',
  wall: 'The Wall', company: 'Company', children: 'Children', elders: 'Elders', neighbors: 'Neighbors',
  family: 'Family',
}

// ---------- small pure helpers (exported for scenes: seeded, never Math.random per frame) ----------

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
export const lerp = (a, b, k) => a + (b - a) * k
export const smoothstep = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k) }

// Deterministic hash of a number (and optional seed) to 0..1.
export function hash1(n, seed = 0) {
  let h = Math.imul((n | 0) ^ Math.imul(seed | 0, 0x9e3779b1), 0x85ebca6b) ^ ((n * 1000) | 0)
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

// Smooth 1D value noise, 0..1, pure in x.
export function noise1(x, seed = 0) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f)
  return lerp(hash1(i, seed), hash1(i + 1, seed), u)
}

// A seeded random generator (mulberry32) for building static layouts once.
export function seeded(seed = 1) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let r = Math.imul(a ^ (a >>> 15), 1 | a)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

// ---------- cues ----------

function whoList(line) {
  const w = line.who
  if (Array.isArray(w)) return w
  return String(w || '').split(/[+,&]/).map(s => s.trim()).filter(Boolean)
}

function prepareCues(raw, fallbackDuration) {
  const cues = raw && typeof raw === 'object' ? raw : {}
  const lines = (Array.isArray(cues.lines) ? cues.lines : [])
    .filter(l => l && isFinite(l.t0) && isFinite(l.t1))
    .map((l, i) => ({ ...l, _i: i, _who: whoList(l) }))
    .sort((a, b) => a.t0 - b.t0 || a._i - b._i)
  const lastEnd = lines.reduce((m, l) => Math.max(m, l.t1), 0)
  const duration = isFinite(cues.duration) && cues.duration > 0 ? cues.duration : Math.max(lastEnd, fallbackDuration)
  return { cues: { ...cues, duration, lines: cues.lines || [] }, lines, duration }
}

// Mouth wobble for one line at time t: syllable-like bumps, deterministic in (line, t).
function lineAmp(line, t) {
  const sung = line.kind === 'sung'
  const local = t - line.t0
  const env = Math.min(1, local / 0.07, (line.t1 - t) / 0.12)
  if (env <= 0) return 0
  const rate = sung ? 2.6 : 4.6                 // syllables per second
  const ph = local * rate + hash1(line._i, 7)
  const k = Math.floor(ph), u = ph - k
  const seed = line._i * 131 + 17
  const r = hash1(k, seed)
  const height = r < 0.12 ? 0.12 : 0.45 + 0.55 * hash1(k, seed + 1)   // an occasional gap between words
  const shape = Math.pow(Math.sin(Math.PI * u), sung ? 0.45 : 0.8)     // sung vowels stay open longer
  return clamp(env * height * shape)
}

// ---------- the stage ----------

export async function createStage(opts = {}) {
  const {
    scene = null,            // 4 -> ../../cues/04.json ; '00-test' -> ../../cues/00-test.json
    canvas = true,
    cuesUrl = null,          // override the cue path
    cues: cuesInline = null, // or pass the cues object directly
    duration: fallbackDuration = 60,
    captions: captionsOpt = true,
    background = '#000',
    mount = document.body,
  } = opts

  const params = new URLSearchParams(location.search)
  const pNum = (k, d) => (params.has(k) && isFinite(parseFloat(params.get(k))) ? parseFloat(params.get(k)) : d)

  // Load cues (never fatal: a missing file gives an empty scene so the page still opens).
  let raw = cuesInline
  if (!raw && (scene !== null || cuesUrl)) {
    const name = typeof scene === 'number' ? String(scene).padStart(2, '0') : String(scene)
    const url = cuesUrl ? new URL(cuesUrl, location.href) : new URL(`../../cues/${name}.json`, location.href)
    try {
      const res = await fetch(url, { cache: 'no-cache' })
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
      raw = await res.json()
    } catch (err) {
      console.warn(`[stage] could not load cues ${url.pathname}: ${err.message}. Using an empty ${fallbackDuration}s scene.`)
      raw = null
    }
  }
  const { cues, lines, duration } = prepareCues(raw, fallbackDuration)
  if (!document.title && cues.title) document.title = cues.title

  // ---------- DOM ----------
  injectCss(background)
  const frame = document.createElement('div')
  frame.className = 'mus-frame'
  const box = document.createElement('div')
  box.className = 'mus-stage'
  frame.appendChild(box)

  let cv = null, ctx = null
  if (canvas) {
    cv = document.createElement('canvas')
    cv.width = WIDTH
    cv.height = HEIGHT
    cv.className = 'mus-canvas'
    box.appendChild(cv)
    ctx = cv.getContext('2d')
  }
  const root = document.createElement('div')
  root.className = 'mus-root'
  box.appendChild(root)

  const showCaptions = captionsOpt && params.get('captions') !== '0'
  const cap = document.createElement('div')
  cap.className = 'mus-captions'
  cap.innerHTML = '<div class="mus-cap"><div class="mus-who"></div><div class="mus-text"></div></div>'
  const capBox = cap.firstChild, capWho = capBox.children[0], capText = capBox.children[1]
  if (showCaptions) box.appendChild(cap)
  mount.appendChild(frame)

  function fit() {
    const s = Math.min(window.innerWidth / WIDTH, window.innerHeight / HEIGHT)
    box.style.transform = `translate(-50%, -50%) scale(${s})`
    dirty = true
  }
  window.addEventListener('resize', fit)

  // ---------- clock ----------
  const inFrame = window.parent !== window
  let mode = params.get('embed') === '1' || inFrame ? 'waiting' : 'own'
  let loop = params.get('loop') === '1'
  let playing = params.get('play') !== '0'
  let base = clamp(pNum('t', 0), 0, duration)   // own clock: time at `since`
  let since = performance.now()
  let followT = 0, followPlaying = false
  let dirty = true

  const ownTime = now => {
    if (!playing) return base
    let t = base + (now - since) / 1000
    if (t >= duration) {
      if (loop && duration > 0) t = t % duration
      else { t = duration; base = duration; playing = false; updateControls() }
    }
    return t
  }
  function seek(t) { base = clamp(t, 0, duration); since = performance.now(); dirty = true }
  function setPlaying(p) {
    if (p === playing) return
    const now = performance.now()
    if (p) { if (base >= duration) base = 0; since = now } else base = ownTime(now)
    playing = p
    updateControls()
  }

  window.addEventListener('message', e => {
    const d = e.data
    if (!d || d.type !== 'musical:t' || e.source !== window.parent) return
    if (mode !== 'follow') { mode = 'follow'; controls.hidden = true; frame.classList.remove('mus-own') }
    if (isFinite(d.t)) followT = clamp(+d.t, 0, duration)
    followPlaying = !!d.playing
  })
  if (inFrame) {
    try { window.parent.postMessage({ type: 'musical:ready', scene, duration, title: cues.title || '' }, '*') } catch (_) {}
  }

  // ---------- standalone controls ----------
  const controls = document.createElement('div')
  controls.className = 'mus-controls'
  controls.innerHTML = `<button class="mus-play" aria-label="Play or pause"></button>
    <input class="mus-scrub" type="range" min="0" max="${duration}" step="0.01" value="0" aria-label="Scrub">
    <span class="mus-time"></span>`
  const btn = controls.querySelector('.mus-play')
  const scrub = controls.querySelector('.mus-scrub')
  const timeEl = controls.querySelector('.mus-time')
  let scrubbing = false, wasPlaying = false
  btn.addEventListener('click', () => setPlaying(!playing))
  scrub.addEventListener('pointerdown', () => { scrubbing = true; wasPlaying = playing; setPlaying(false) })
  scrub.addEventListener('input', () => seek(parseFloat(scrub.value)))
  const endScrub = () => { if (scrubbing) { scrubbing = false; if (wasPlaying) setPlaying(true) } }
  scrub.addEventListener('pointerup', endScrub)
  scrub.addEventListener('change', endScrub)
  window.addEventListener('keydown', e => {
    if (mode !== 'own' || e.target.tagName === 'INPUT' && e.key !== ' ') return
    if (e.key === ' ' || e.key === 'k') { e.preventDefault(); setPlaying(!playing) }
    else if (e.key === 'ArrowRight') seek(ownTime(performance.now()) + (e.shiftKey ? 1 : 5))
    else if (e.key === 'ArrowLeft') seek(ownTime(performance.now()) - (e.shiftKey ? 1 : 5))
    else if (e.key === 'Home') seek(0)
  })
  let idleTimer = 0
  window.addEventListener('pointermove', () => {
    frame.classList.remove('mus-idle')
    clearTimeout(idleTimer)
    idleTimer = setTimeout(() => frame.classList.add('mus-idle'), 2500)
  })
  function updateControls() { btn.textContent = playing ? '❚❚' : '▶'; btn.classList.toggle('on', playing) }
  updateControls()
  frame.appendChild(controls)
  if (mode === 'own') frame.classList.add('mus-own')
  else {
    controls.hidden = true
    // No player talking to us after a moment: run standalone after all.
    setTimeout(() => {
      if (mode === 'waiting') { mode = 'own'; controls.hidden = false; frame.classList.add('mus-own'); since = performance.now() }
    }, 1500)
  }
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

  // ---------- cue queries ----------
  function lineAt(t) {
    let hit = null
    for (const l of lines) {
      if (l.t0 > t) break
      if (t < l.t1) hit = l                  // overlapping lines: the latest to start wins
    }
    return hit
  }
  function linesFor(who, t) {
    const out = []
    for (const l of lines) {
      if (l.t0 > t) break
      if (t < l.t1 && l._who.includes(who)) out.push(l)
    }
    return out
  }
  const speaking = (who, t) => linesFor(who, t).length > 0
  const amp = (who, t) => linesFor(who, t).reduce((m, l) => Math.max(m, lineAmp(l, t)), 0)
  const song = cues.song && isFinite(cues.song.t0) && isFinite(cues.song.t1) ? cues.song : null
  const inSong = t => !!song && t >= song.t0 && t < song.t1
  const songT = t => (song ? clamp(t - song.t0, 0, song.t1 - song.t0) : 0)
  const progress = t => (duration > 0 ? clamp(t / duration) : 0)
  // Find a line by (part of) its text, to tie a story moment to the words that name it.
  const findLine = (text, who) => {
    const q = String(text).toLowerCase()
    return lines.find(l => String(l.text || '').toLowerCase().includes(q) && (!who || l._who.includes(who))) || null
  }
  const linesBy = who => lines.filter(l => l._who.includes(who))

  // ---------- captions ----------
  let capKey = null
  function drawCaption(t) {
    const l = lineAt(t)
    const key = l ? l._i : null
    if (key !== capKey) {
      capKey = key
      if (l) {
        const who = l.name || l._who.map(w => NAMES[w] || w).join(' & ')
        capWho.textContent = who
        capText.textContent = l.text || ''
        capBox.classList.toggle('sung', l.kind === 'sung')
        capBox.classList.toggle('narration', l.kind === 'narration')
      }
    }
    const o = l ? Math.min(1, (t - l.t0) / 0.15, (l.t1 - t) / 0.2) : 0
    capBox.style.opacity = clamp(o).toFixed(3)
  }

  // ---------- frame loop ----------
  const handlers = []
  let lastT = NaN
  const stage = {
    width: WIDTH, height: HEIGHT, ctx, canvas: cv, root, cues, duration,
    get t() { return lastT },
    get playing() { return mode === 'follow' ? followPlaying : mode === 'own' && playing },
    get mode() { return mode },
    onFrame(fn) { handlers.push(fn); dirty = true; return () => { const i = handlers.indexOf(fn); if (i >= 0) handlers.splice(i, 1) } },
    lineAt, speaking, amp, inSong, songT, progress, findLine, linesBy,
    seek: t => { if (mode !== 'follow') seek(t) },
    play: () => setPlaying(true), pause: () => setPlaying(false),
    names: NAMES,
  }

  function tick(now) {
    requestAnimationFrame(tick)
    const t = mode === 'follow' ? followT : ownTime(now)
    if (mode === 'own' && !scrubbing) {
      scrub.value = t
      timeEl.textContent = `${fmt(t)} / ${fmt(duration)}`
    }
    if (t === lastT && !dirty) return
    lastT = t
    dirty = false
    for (const fn of handlers.slice()) {
      try { fn(t, stage) } catch (err) { console.error(err) }
    }
    if (showCaptions) drawCaption(t)
  }
  fit()
  requestAnimationFrame(tick)
  return stage
}

function injectCss(bg) {
  if (document.getElementById('mus-stage-css')) return
  const s = document.createElement('style')
  s.id = 'mus-stage-css'
  s.textContent = `
html,body{margin:0;height:100%;background:${bg};overflow:hidden}
.mus-frame{position:fixed;inset:0;background:${bg}}
.mus-stage{position:absolute;left:50%;top:50%;width:${WIDTH}px;height:${HEIGHT}px;transform-origin:50% 50%;overflow:hidden;background:#000}
.mus-canvas,.mus-root{position:absolute;inset:0;width:${WIDTH}px;height:${HEIGHT}px}
.mus-root{pointer-events:none}
.mus-captions{position:absolute;left:0;right:0;bottom:0;height:16%;display:flex;align-items:center;justify-content:center;
  pointer-events:none;background:linear-gradient(to top,rgba(0,0,0,.55),rgba(0,0,0,.25) 70%,transparent)}
.mus-own .mus-captions{padding-bottom:24px;box-sizing:border-box}
.mus-cap{max-width:1500px;text-align:center;opacity:0;color:#fff7ea;
  font-family:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,"Times New Roman",serif;
  text-shadow:0 2px 6px rgba(0,0,0,.85),0 0 18px rgba(0,0,0,.6)}
.mus-who{font-variant:small-caps;font-variant-caps:all-small-caps;letter-spacing:.14em;font-size:30px;color:#ffcf7a;margin-bottom:4px}
.mus-text{font-size:44px;line-height:1.22}
.mus-cap.sung .mus-text{font-style:italic}
.mus-cap.sung .mus-text::before{content:"♪ ";color:#ffcf7a;font-style:normal}
.mus-cap.sung .mus-text::after{content:" ♪";color:#ffcf7a;font-style:normal}
.mus-cap.narration .mus-text{color:#e9e2ff}
.mus-controls{position:fixed;left:0;right:0;bottom:0;height:40px;display:flex;align-items:center;gap:12px;padding:0 14px;
  background:linear-gradient(to top,rgba(0,0,0,.7),transparent);font:13px -apple-system,system-ui,sans-serif;color:#ddd;
  transition:opacity .4s;z-index:10}
.mus-controls[hidden]{display:none}
.mus-idle .mus-controls{opacity:0}
.mus-play{width:30px;height:26px;border:1px solid rgba(255,255,255,.35);border-radius:6px;background:rgba(0,0,0,.4);
  color:#fff;font-size:12px;cursor:pointer;padding:0}
.mus-scrub{flex:1;accent-color:#ffb347;cursor:pointer}
.mus-time{font-variant-numeric:tabular-nums;min-width:84px;text-align:right}
`
  document.head.appendChild(s)
}
