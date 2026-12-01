// The review bar on every option (Julian's chooser at grateful.gg/cosmic-options): back to all options, and Film or
// Photo, which shows the room's film or Julian's poster in the same frame (?photo starts on the photo). Inside the
// chooser's live previews (a frame) the bar stays out of the way: the chooser has its own buttons.
(function () {
  const framed = window.self !== window.top;
  const film = document.getElementById('film');
  const img = document.createElement('img');
  if (film) {
    img.src = 'img/poster.jpg'; img.alt = 'Cosmic Concert poster: Constanza, Aaron, Matthew and Julian with their instruments';
    img.className = 'mode-photo';
    img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 45%;display:none;z-index:1';
    film.parentElement.appendChild(img);
  }
  const sound = document.querySelector('[data-sound]');
  const css = document.createElement('style');
  css.textContent = ':root{--toolbar:' + (framed ? '0px' : 'calc(48px + env(safe-area-inset-top,0px))') + '}'
    + 'body{padding-top:var(--toolbar)}'
    + '.mode-top{position:fixed;z-index:300;left:0;right:0;top:0;height:var(--toolbar);padding:env(safe-area-inset-top,0px) max(10px,env(safe-area-inset-right,0px)) 0 max(10px,env(safe-area-inset-left,0px));display:flex;align-items:center;justify-content:space-between;gap:10px;background:#111;color:#fff;font:700 13px/1 system-ui,-apple-system,sans-serif}'
    + '.mode-top a{color:#fff;text-decoration:none;padding:10px 8px;border-radius:10px}'
    + '.mode-top a:active{background:rgba(255,255,255,.12)}'
    + '.mode-bar{display:flex;padding:3px;border-radius:999px;background:rgba(255,255,255,.14)}'
    + '.mode-bar button{border:0;background:none;color:#fff;font:700 13px/1 system-ui,-apple-system,sans-serif;padding:8px 14px;border-radius:999px;cursor:pointer}'
    + '.mode-bar button[aria-pressed="true"]{background:#fff;color:#111}'
    + '.mode-toast{position:fixed;z-index:400;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 90px);transform:translateX(-50%);width:min(320px,calc(100vw - 32px));padding:12px 16px;border-radius:14px;background:rgba(0,0,0,.88);color:#fff;font:600 14px/1.35 system-ui,-apple-system,sans-serif;text-align:center;box-shadow:0 10px 30px -10px rgba(0,0,0,.6)}';
  document.head.appendChild(css);
  const bar = document.createElement('div');
  bar.className = 'mode-bar';
  bar.innerHTML = '<button type="button" data-m="film">Film</button><button type="button" data-m="photo">Photo</button>';
  if (!framed) {
    const top = document.createElement('div');
    top.className = 'mode-top';
    top.innerHTML = '<a href="../">← All options</a>';
    if (film) top.appendChild(bar);
    document.body.appendChild(top);
  }
  function set(m) {
    if (!film) return;
    const photo = m === 'photo';
    img.style.display = photo ? 'block' : 'none';
    film.style.visibility = photo ? 'hidden' : 'visible';
    if (photo) film.muted = true;
    if (sound) sound.style.display = photo ? 'none' : '';
    bar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
    try { const u = new URL(location.href); if (photo) u.searchParams.set('photo', ''); else u.searchParams.delete('photo'); history.replaceState(null, '', u.toString().replace('photo=', 'photo')); } catch (e) { /* a frame that won't take it */ }
  }
  bar.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) set(b.dataset.m); });
  set(new URLSearchParams(location.search).has('photo') ? 'photo' : 'film');
  // a pay button in a preview takes no money: it says what the live page does
  let toastT = null;
  document.querySelectorAll('[data-preview-pay]').forEach((btn) => btn.addEventListener('click', () => {
    let t = document.querySelector('.mode-toast');
    if (!t) { t = document.createElement('div'); t.className = 'mode-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = 'This is a preview. On the live page this opens Apple Pay or card checkout.';
    clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 3200);
  }));
})();
