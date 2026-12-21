// stage.js: the harness every scene uses.
// Time, cues, 1920x1080 letterboxed scaling, captions, and a standalone player.
//
//   const stage = await createStage({ scene: 4, canvas: true })
//   stage.onFrame(t => render(t))
//
// Clock: inside the player's iframe the parent posts {type: 'musical:t', t, playing} and the stage follows it
// exactly. Opened on its own, the stage runs its own clock and shows play/pause + a scrub bar at the bottom.
// URL options (standalone): ?t=SECONDS seek, ?paused=1 start paused, ?captions=0 hide captions.

const W = 1920, H = 1080;

const CSS = `
html, body { margin: 0; padding: 0; background: #000; overflow: hidden; width: 100%; height: 100%; }
.mx-frame { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; transform-origin: 0 0;
  overflow: hidden; background: #05040a; }
.mx-canvas, .mx-root { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; }
.mx-root { pointer-events: none; }
.mx-caption { position: absolute; left: 0; right: 0; bottom: 0; height: ${Math.round(H * 0.16)}px;
  display: flex; flex-direction: column; align-items: center; justify-content: flex-start; padding-top: 18px;
  box-sizing: border-box; pointer-events: none; text-align: center;
  font-family: ui-serif, Georgia, "Times New Roman", serif; color: #fff7e8;
  background: linear-gradient(to top, rgba(0,0,0,.55), rgba(0,0,0,0)); transition: opacity .25s; }
.mx-caption.mx-off { opacity: 0; }
.mx-who { font-variant: small-caps; letter-spacing: .14em; font-size: 26px; color: #f5c46b; margin-bottom: 6px;
  font-family: ui-sans-serif, -apple-system, "Helvetica Neue", Arial, sans-serif; text-transform: lowercase; }
.mx-who.mx-sung { color: #ffd98a; }
.mx-text { font-size: 38px; line-height: 1.25; max-width: 1500px; text-shadow: 0 2px 6px rgba(0,0,0,.8); }
.mx-text.mx-narr { font-style: italic; color: #e9e2d6; font-size: 34px; }
.mx-text.mx-sungtext::before, .mx-text.mx-sungtext::after { content: " \\266A "; color: #f5c46b; font-style: normal; }
.mx-bar { position: fixed; left: 0; right: 0; bottom: 0; height: 40px; display: flex; align-items: center; gap: 12px;
  padding: 0 14px; box-sizing: border-box; background: rgba(8,6,14,.72); color: #eee;
  font: 13px/1 ui-monospace, Menlo, monospace; z-index: 10; transition: opacity .4s; }
.mx-bar.mx-idle { opacity: 0; }
.mx-bar button { all: unset; cursor: pointer; width: 28px; height: 28px; display: grid; place-items: center;
  border-radius: 50%; background: #f5c46b; color: #1a1020; font-size: 13px; }
.mx-bar input[type=range] { flex: 1; accent-color: #f5c46b; }
.mx-bar .mx-time { min-width: 120px; text-align: right; opacity: .85; }
`;

const pad2 = (n) => String(n).padStart(2, '0');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = (s) => `${Math.floor(s / 60)}:${pad2(Math.floor(s % 60))}`;

// Small deterministic hash noise (no Math.random per frame).
function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function noise1(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i) * (1 - u) + hash(i + 1) * u; }

function syllables(text) {
  const m = String(text || '').toLowerCase().match(/[aeiouyàáâãäåèéêëìíîïòóôõöùúûüœæ]+/g);
  return Math.max(1, m ? m.length : 1);
}

export async function createStage(opts = {}) {
  const { scene = 0, canvas = true, captions: capOpt = true, cuesUrl } = opts;
  const params = new URLSearchParams(location.search);

  // ---- DOM ----
  if (!document.getElementById('mx-style')) {
    const st = document.createElement('style'); st.id = 'mx-style'; st.textContent = CSS; document.head.appendChild(st);
  }
  const frame = document.createElement('div'); frame.className = 'mx-frame';
  let cnv = null, ctx = null;
  if (canvas) {
    cnv = document.createElement('canvas'); cnv.className = 'mx-canvas'; cnv.width = W; cnv.height = H;
    frame.appendChild(cnv); ctx = cnv.getContext('2d');
  }
  const root = document.createElement('div'); root.className = 'mx-root'; frame.appendChild(root);
  const cap = document.createElement('div'); cap.className = 'mx-caption mx-off';
  const capWho = document.createElement('div'); capWho.className = 'mx-who';
  const capText = document.createElement('div'); capText.className = 'mx-text';
  cap.append(capWho, capText); frame.appendChild(cap);
  document.body.appendChild(frame);
  const showCaptions = capOpt && params.get('captions') !== '0';
  if (!showCaptions) cap.style.display = 'none';

  function fit() {
    const s = Math.min(innerWidth / W, innerHeight / H);
    frame.style.transform = `translate(${(innerWidth - W * s) / 2}px, ${(innerHeight - H * s) / 2}px) scale(${s})`;
  }
  addEventListener('resize', () => { fit(); dirty = true; }); fit();

  // ---- cues ----
  const name = typeof scene === 'number' ? pad2(scene) : String(scene);
  const url = cuesUrl || new URL(`../cues/${name}.json`, import.meta.url).href;
  let cues;
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    cues = await r.json();
  } catch (e) {
    console.warn(`stage: could not load cues ${url} (${e.message}); using an empty 60 s scene`);
    cues = { scene, title: document.title || `Scene ${name}`, duration: 60, song: null, lines: [] };
  }
  const lines = (cues.lines || []).slice().sort((a, b) => a.t0 - b.t0)
    .map((l) => ({ ...l, syl: syllables(l.text) }));
  const duration = cues.duration || (lines.length ? lines[lines.length - 1].t1 + 2 : 60);
  if (!document.title && cues.title) document.title = cues.title;

  const matches = (who, l) => Array.isArray(who) ? who.includes(l.who) : l.who === who;
  function lineAt(t) {
    let hit = null;
    for (const l of lines) { if (l.t0 > t) break; if (t < l.t1) hit = l; }
    return hit;
  }
  function lineOf(who, t) {
    let hit = null;
    for (const l of lines) { if (l.t0 > t) break; if (t < l.t1 && matches(who, l)) hit = l; }
    return hit;
  }
  const speaking = (who, t) => !!lineOf(who, t);
  function amp(who, t) {
    const l = lineOf(who, t);
    if (!l) return 0;
    const dt = t - l.t0, len = l.t1 - l.t0;
    const env = clamp(dt / 0.08, 0, 1) * clamp((l.t1 - t) / 0.12, 0, 1);
    const rate = clamp(l.syl / Math.max(0.3, len), 1.5, 7);            // syllables per second
    const ph = dt * rate;
    const seed = l.t0 * 13.7;
    const syl = Math.pow(Math.abs(Math.sin(Math.PI * ph)), l.kind === 'sung' ? 0.6 : 1.1);
    const jitter = 0.55 + 0.45 * noise1(ph * 1.7 + seed);
    const sustain = l.kind === 'sung' ? 0.25 : 0.05;
    return clamp(env * (sustain + (1 - sustain) * syl * jitter), 0, 1);
  }
  const song = cues.song || null;
  const inSong = (t) => !!song && t >= song.t0 && t < song.t1;
  const songT = (t) => (song ? t - song.t0 : 0);
  const progress = (t) => clamp(t / duration, 0, 1);
  const findLine = (re, who) => lines.find((l) => (who ? matches(who, l) : true) &&
    (re instanceof RegExp ? re.test(l.text) : l.text.toLowerCase().includes(String(re).toLowerCase()))) || null;

  // ---- clock ----
  const embedded = window.parent !== window;
  let external = false;                       // true once the parent drives us
  let t = clamp(parseFloat(params.get('t')) || 0, 0, duration);
  let playing = params.get('paused') !== '1';
  let wallStart = performance.now(), tStart = t;
  let dirty = true;

  function seek(nt) { t = clamp(nt, 0, duration); tStart = t; wallStart = performance.now(); dirty = true; syncBar(); }
  function play() { if (t >= duration) t = 0; playing = true; tStart = t; wallStart = performance.now(); syncBar(); }
  function pause() { playing = false; syncBar(); }

  addEventListener('message', (e) => {
    const d = e.data;
    if (!d || d.type !== 'musical:t' || typeof d.t !== 'number') return;
    if (!external) { external = true; if (bar) bar.remove(); bar = null; }
    if (d.t !== t) dirty = true;
    t = clamp(d.t, 0, duration); playing = !!d.playing;
  });

  // ---- standalone controls ----
  let bar = null, btn = null, range = null, timeLbl = null, idleTimer = 0;
  if (!embedded) {
    bar = document.createElement('div'); bar.className = 'mx-bar';
    btn = document.createElement('button'); btn.setAttribute('aria-label', 'Play or pause');
    range = document.createElement('input'); range.type = 'range'; range.min = 0; range.max = duration; range.step = 0.01;
    timeLbl = document.createElement('span'); timeLbl.className = 'mx-time';
    bar.append(btn, range, timeLbl); document.body.appendChild(bar);
    btn.onclick = () => (playing ? pause() : play());
    range.oninput = () => seek(parseFloat(range.value));
    addEventListener('keydown', (e) => {
      if (e.code === 'Space') { e.preventDefault(); playing ? pause() : play(); }
      else if (e.code === 'ArrowRight') seek(t + 5);
      else if (e.code === 'ArrowLeft') seek(t - 5);
    });
    const wake = () => { bar && bar.classList.remove('mx-idle'); clearTimeout(idleTimer);
      idleTimer = setTimeout(() => { if (bar && playing) bar.classList.add('mx-idle'); }, 2500); };
    addEventListener('mousemove', wake); wake();
  } else {
    try { parent.postMessage({ type: 'musical:ready', scene: cues.scene ?? scene, duration }, '*'); } catch (_) {}
  }
  function syncBar() {
    if (!bar) return;
    btn.textContent = playing ? '\u275A\u275A' : '\u25B6';
    range.value = t;
    timeLbl.textContent = `${fmt(t)} / ${fmt(duration)}`;
  }
  syncBar();

  // ---- captions ----
  let capLine;
  function drawCaption(tt) {
    if (!showCaptions) return;
    const l = lineAt(tt);
    if (l === capLine) return;
    capLine = l;
    if (!l) { cap.classList.add('mx-off'); return; }
    cap.classList.remove('mx-off');
    const who = l.who === 'narrator' ? 'narrator' : (cues.names?.[l.who] || NAMES[l.who] || l.who);
    capWho.textContent = who;
    capWho.className = 'mx-who' + (l.kind === 'sung' ? ' mx-sung' : '');
    capText.textContent = l.text;
    capText.className = 'mx-text' + (l.kind === 'narration' ? ' mx-narr' : '') + (l.kind === 'sung' ? ' mx-sungtext' : '');
  }

  // ---- frame loop ----
  const frameFns = [];
  let lastBarSync = 0;
  function loop(now) {
    if (!external && playing) {
      t = tStart + (now - wallStart) / 1000;
      if (t >= duration) { t = duration; playing = false; syncBar(); }
      dirty = true;
      if (now - lastBarSync > 200) { syncBar(); lastBarSync = now; }
    }
    if (dirty || external) {
      dirty = false;
      for (const fn of frameFns) {
        try { fn(t); } catch (e) { console.error(e); }
      }
      drawCaption(t);
    }
    requestAnimationFrame(loop);
  }

  const stage = {
    width: W, height: H, ctx, canvas: cnv, root, cues, duration,
    get t() { return t; }, get playing() { return playing; }, get embedded() { return external || embedded; },
    onFrame(fn) { frameFns.push(fn); dirty = true; return fn; },
    lineAt, speaking, amp, inSong, songT, progress, findLine,
    lines, seek, play, pause,
  };
  window.__stage = stage;
  requestAnimationFrame(loop);
  return stage;
}

// Display names for captions (who key -> name).
export const NAMES = {
  narrator: 'narrator', gigi: 'Gigi', more: 'MORE', walt: 'Grandpa Walt', maisie: 'Maisie', luke: 'Luke', mom: 'Mom',
  june: 'Grandma June', bia: 'Bia', davi: 'Davi', mae: 'Mãe', seujorge: 'Seu Jorge', cida: 'Dona Cida', beto: 'Tio Beto',
  salim: 'Jaddi Salim', hamad: 'Hamad', mariam: 'Mariam', fumiko: 'Obaachan Fumiko', hana: 'Hana', rosa: 'Abuela Rosa',
  killa: 'Killa', inti: 'Inti', minho: 'Harabeoji Min-ho', jun: 'Jun', seoyeon: 'Seo-yeon', lea: 'Léa', theo: 'Théo',
  odette: 'Madame Odette', avi: 'Saba Avi', tamar: 'Tamar', eitan: 'Eitan', ima: 'Ima', abba: 'Abba', wall: 'the wall',
  company: 'company', children: 'children', elders: 'elders', neighbors: 'neighbours', family: 'family',
};

// Helpers scenes may share.
export { hash, noise1, clamp };
