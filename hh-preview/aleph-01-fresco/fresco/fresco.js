/* Fresco: a painted wall that lives, drawn live from a handful of paintings and the song's own measurements.
   Fresco.create(canvas, opts) has the same face as the Otiyot letter engine (ready, frame(t, dt), plan, end), so
   hhvid.html captions it, previews it live and renders it the same way.
   - The camera moves across each painting in shots cut on bar lines (one gentle move a shot, no dissolves).
   - The painted water rolls, wind and smoke sway, lamps and flames breathe.
   - A faint prismatic shimmer drifts over the light parts of the plaster and breathes with the bass.
   - The drop, and only the drop, gets a flash, a punch-in and a colour split.
   opts: {viz: <music map json>, scenes: <scenes json>, size: [w, h], preserve}
   Scenes json: paintings {key: {src, water, ribbon, lights: [[x, y, r, strength]]}}, drop, bar, shotBars,
   captions[i] (one per caption, intro first) and credits = {segs: [{p, crops: [[x, y, z0, z1?]], bars?, shot?, dark?: [b0, b1]}]}.
   Hebrew House, 2026-11-30. */
(() => {
const VS = `#version 300 es
in vec2 p; out vec2 v;
void main() { v = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5); gl_Position = vec4(p, 0.0, 1.0); }`;
const FS = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D img;
uniform vec3 cam;                      // centre x, y and the crop's size (1 / zoom)
uniform float t, water, ribbon, bright, bass, kick, flash, split, aspect;
uniform vec4 L0, L1;                   // lamps and flames: x, y, radius, strength
vec3 hue(float h) { return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
vec3 samp(vec2 u) { return texture(img, u).rgb; }
void main() {
  vec2 u = cam.xy + (v - 0.5) * cam.z;
  float wm = water > 0.0 ? smoothstep(water - 0.02, water + 0.08, u.y) : 0.0;          // painted water rolls
  u += wm * vec2(sin(u.y * 70.0 - t * 1.6) * 0.0016 + sin(u.y * 23.0 + t * 0.7) * 0.0012, sin(u.x * 38.0 + t * 1.3) * 0.0012);
  float rm = ribbon > 0.0 ? 1.0 - smoothstep(ribbon - 0.06, ribbon + 0.04, u.y) : 0.0;  // wind and smoke sway
  u += rm * vec2(sin(u.y * 18.0 + t * 0.9) * 0.0018, sin(u.x * 14.0 - t * 0.8) * 0.0013);
  vec3 c = split > 0.0 ? vec3(samp(u + vec2(split, 0.0)).r, samp(u).g, samp(u - vec2(split, 0.0)).b) : samp(u);
  float fl = 0.75 + 0.25 * sin(t * 13.0) * sin(t * 7.3 + 1.0) + 0.15 * sin(t * 23.0 + 2.0);
  for (int i = 0; i < 2; i++) {
    vec4 L = i == 0 ? L0 : L1;
    if (L.z <= 0.0) continue;
    vec2 d = (u - L.xy) * vec2(aspect, 1.0);
    float g = exp(-dot(d, d) / (L.z * L.z));
    c += vec3(1.0, 0.62, 0.28) * g * L.w * (0.18 + 0.22 * fl + 0.22 * kick);
  }
  float lum = dot(c, vec3(0.299, 0.587, 0.114));
  vec3 ir = hue(fract(u.x * 0.9 + u.y * 0.55 + t * 0.035 + sin(u.y * 6.0 + t * 0.4) * 0.08));
  float s = (0.06 + 0.10 * bass + 0.05 * kick) * smoothstep(0.25, 0.9, lum);             // the prismatic shimmer
  c = mix(c, c * (0.72 + 0.56 * ir), s);
  c *= bright * (1.0 + 0.035 * kick);
  c = mix(c, vec3(1.0), flash);
  o = vec4(c, 1.0);
}`;

function decode(v) {   // the music map hebrew.house measures: kicks (centisecond gaps) and six bands at 5 fps, 4 bits each
  const q = Uint8Array.from(atob(v.bands), ch => ch.charCodeAt(0));
  let acc = 0; const K = Array.from(v.beats, d => (acc += d) / 100);
  const nf = q.length / 3, fps = v.fps;
  const at = (i, b) => { i = Math.max(0, Math.min(nf - 1, i)); const y = q[i * 3 + (b >> 1)]; return ((b & 1) ? (y & 15) : (y >> 4)) / 15; };
  const band = (t, b) => { const f = t * fps - 0.5, i = Math.floor(f), r = f - i; return at(i, b) * (1 - r) + at(i + 1, b) * r; };
  const lastKick = t => { let lo = 0, hi = K.length - 1, k = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (K[m] <= t) { k = m; lo = m + 1; } else hi = m - 1; } return k < 0 ? -1e9 : K[k]; };
  return {band, lastKick};
}

function create(canvas, opts = {}) {
  const [W, H] = opts.size || [1920, 1080]; canvas.width = W; canvas.height = H;
  const gl = canvas.getContext('webgl2', {preserveDrawingBuffer: !!opts.preserve, antialias: false});
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const ap = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['img', 'cam', 't', 'water', 'ribbon', 'bright', 'bass', 'kick', 'flash', 'split', 'aspect', 'L0', 'L1'].forEach(k => U[k] = gl.getUniformLocation(prog, k));
  gl.viewport(0, 0, W, H);
  const upload = im => {
    const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return {tx, aspect: im.naturalWidth / im.naturalHeight};
  };
  const eng = {plan: [], end: 0}; let S = null, V = null, TX = {}, SH = [];
  const lerp = (a, b, u) => a + (b - a) * u, clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  function shots(spans) {   // each caption's span becomes shots of a few bars, cut on bar lines, one gentle move each
    const out = [], bar = S.bar;
    for (const sp of spans) {
      let t = sp.t0;
      sp.segs.forEach((g, gi) => {
        const last = gi === sp.segs.length - 1, gEnd = last ? sp.t1 : Math.min(sp.t1, t + (g.bars || 4) * bar), g0 = t;
        let k = 0;
        while (t < gEnd - 0.25 * bar) {
          const len = (g.shot || S.shotBars || 2) * bar;
          let t1 = Math.min(gEnd, t + len); if (gEnd - t1 < 0.75 * bar) t1 = gEnd;   // no sliver of a shot at the end
          const c = g.crops[k % g.crops.length], n = g.crops[(k + 1) % g.crops.length];
          const dk = g.dark || [1, 1], br = x => lerp(dk[0], dk[1], clamp((x - g0) / Math.max(0.01, gEnd - g0), 0, 1));
          out.push({t0: t, t1, p: g.p, a: [c[0], c[1], c[2]], b: [c[0] + (n[0] - c[0]) * 0.12, c[1] + (n[1] - c[1]) * 0.12, c[3] || c[2] * 1.08], br0: br(t), br1: br(t1)});
          t = t1; k++;
        }
        t = gEnd;
      });
    }
    return out;
  }
  eng.useSchedule = (SCH, end, cred) => {   // called by hhvid.html once the captions are placed: the pictures follow the words
    const snap = x => Math.max(0, S.drop + Math.round((x - S.drop) / S.bar) * S.bar);
    const items = [];
    SCH.forEach((x, i) => { const c = S.captions[i]; if (x.t0 >= 0 && c) items.push({t: i === 0 ? 0 : c.from === 'drop' ? S.drop : snap(x.t0 - 0.5), segs: c.segs}); });   // "from": "drop" pins a scene to the drop
    if (S.credits && cred < end) items.push({t: snap(cred), segs: S.credits.segs});
    items.sort((a, b) => a.t - b.t);
    SH = shots(items.map((x, i) => ({t0: x.t, t1: i + 1 < items.length ? items[i + 1].t : end, segs: x.segs})));
    return SH.map(s => [s.t0.toFixed(2), s.p]);
  };
  eng.ready = (async () => {
    const [scn, viz] = await Promise.all([fetch(opts.scenes).then(r => r.json()), fetch(opts.viz).then(r => r.json())]);
    S = scn; V = decode(viz); eng.end = viz.len;
    await Promise.all(Object.entries(S.paintings).map(async ([k, p]) => { const im = new Image(); im.src = p.src; await im.decode(); TX[k] = upload(im); }));
    const step = 2 * S.bar; let x = S.drop - Math.floor(S.drop / step) * step; const grid = [0];   // two-bar sections, one starting on the drop
    for (; x < eng.end; x += step) if (x > 0.05) grid.push(x);
    for (let i = 0; i + 1 < grid.length; i++) eng.plan.push({t0: grid[i], t1: grid[i + 1], kind: '*', mood: grid[i] >= S.drop - 0.05 ? 'psy' : 'calm', flash: Math.abs(grid[i] - S.drop) < 0.05});
    SH = shots([{t0: 0, t1: eng.end, segs: S.captions[0].segs}]);   // until the captions are placed
    return true;
  })();
  eng.frame = (t, dt) => {
    if (!SH.length) return;
    let s = SH.find(x => t >= x.t0 && t < x.t1) || (t < SH[0].t0 ? SH[0] : SH[SH.length - 1]);
    const P = S.paintings[s.p], T = TX[s.p], u = clamp((t - s.t0) / (s.t1 - s.t0), 0, 1), e = 0.5 * u + 0.25 * (1 - Math.cos(Math.PI * u));
    const dd = t - S.drop, hit = dd >= 0 ? Math.exp(-dd * 4) : 0;
    let z = lerp(s.a[2], s.b[2], e) * (1 + 0.07 * hit);
    const sc = 1 / z, x = clamp(lerp(s.a[0], s.b[0], e), sc / 2, 1 - sc / 2), y = clamp(lerp(s.a[1], s.b[1], e), sc / 2, 1 - sc / 2);
    const L = P.lights || [], l = i => L[i] || [0, 0, 0, 0];
    gl.bindTexture(gl.TEXTURE_2D, T.tx); gl.uniform1i(U.img, 0);
    gl.uniform3f(U.cam, x, y, sc); gl.uniform1f(U.t, t); gl.uniform1f(U.water, P.water || 0); gl.uniform1f(U.ribbon, P.ribbon || 0);
    gl.uniform1f(U.bright, lerp(s.br0, s.br1, u)); gl.uniform1f(U.aspect, T.aspect);
    gl.uniform1f(U.bass, V.band(t, 0) * (dd >= 0 ? 1 : 0.4)); gl.uniform1f(U.kick, dd >= 0 ? Math.exp(-(t - V.lastKick(t)) * 7) : 0);
    gl.uniform1f(U.flash, dd >= 0 ? 0.9 * Math.exp(-dd * 10) : 0); gl.uniform1f(U.split, dd >= 0 ? 0.007 * Math.exp(-dd * 5) : 0);
    gl.uniform4f(U.L0, ...l(0)); gl.uniform4f(U.L1, ...l(1));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  return eng;
}
window.Fresco = {create};
})();
