// Film or photo: every option can show the room's film or Julian's poster in the same frame (?photo starts on the photo).
(function () {
  const film = document.getElementById('film');
  if (!film) return;
  const box = film.parentElement;
  const img = document.createElement('img');
  img.src = 'img/poster.jpg'; img.alt = 'Cosmic Concert poster: Constanza, Aaron, Matthew and Julian with their instruments';
  img.className = 'mode-photo';
  img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 45%;display:none;z-index:1';
  box.appendChild(img);
  const sound = document.querySelector('[data-sound]');
  const bar = document.createElement('div');
  bar.className = 'mode-bar';
  bar.innerHTML = '<button type="button" data-m="film">Film</button><button type="button" data-m="photo">Photo</button>';
  const css = document.createElement('style');
  css.textContent = '.mode-bar{position:fixed;z-index:100;top:calc(env(safe-area-inset-top,0px) + 8px);right:max(8px,env(safe-area-inset-right,0px));display:flex;padding:3px;border-radius:999px;background:rgba(0,0,0,.62);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 4px 14px -6px rgba(0,0,0,.6)}'
    + '.mode-bar button{border:0;background:none;color:#fff;font:700 12px/1 system-ui,sans-serif;padding:8px 12px;border-radius:999px;cursor:pointer}'
    + '.mode-bar button[aria-pressed="true"]{background:#fff;color:#111}';
  document.head.appendChild(css);
  document.body.appendChild(bar);
  function set(m) {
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
})();
