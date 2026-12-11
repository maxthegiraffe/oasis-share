// The live page's words (MIRACLE_COPY, pageFlows) and real media, shared by the four designs.
window.MOL = {
  rsvp: 'https://app.grateful.gg/miracleoflight?rsvp=1',
  live: 'https://app.grateful.gg/miracleoflight',
  eyebrow: 'Grateful Giraffes',
  title: 'The Miracle of Light',
  edition: 'Celebrate the 8th night of Hanukkah & Shabbat at the Nehmadi Estate',
  date: 'Friday, December 11',
  doors: 'Doors open at 5 PM',
  where: 'Beverly Hills',
  occasion: { title: 'A momentous occasion',
    body: 'The Grateful Giraffes are gathering for the rare night we light 11 candles on the 11th: the menorah’s eight, its shamash, and two for Shabbat. Hanukkah and Shabbat meet, and the most light of the whole year is lit together.',
    footer: 'Light is how this all became real. The deepest light is always hidden, and it comes straight from the Source.' },
  program: { eyebrow: 'Times are approximate', title: 'The Program' },
  stops: [
    ['5:00 PM', 'Doors open', 'Arrive at the Nehmadi Estate and settle in, with cacao from Gonzalo and candle painting with Alexa: paint a candle in colored wax and take it home'],
    ['All night', 'The Healing Zone', 'Dey, Kim and Mikey of Radiance with cupping, stretching, bodywork and massage'],
    ['All night', 'The Light Experience in the Theater', 'Matthieu brings his Light Machine for light healing, in small groups throughout the night'],
    ['6:00 PM', 'A welcoming ceremony', 'With Max, Julian and Ari, our co-host, sharing the deeper meaning of Hanukkah'],
    ['6:30 PM', 'Inner Light: A Sound Meditation', 'Julian and Aaron Sinclair on cello lead us inward, with Reiki from Dewey'],
    ['7:30 PM', 'Candle lighting & blessings', 'Jordana on the wisdom of Kabbalah around the menorah, then we light 11 candles together: the menorah’s eight, its shamash, and two for Shabbat'],
    ['8:00 PM', 'A potluck Shabbat dinner with live music', 'Kiddush, challah and the offerings we each bring from the heart, on a beautiful bowl, plate or platter'],
    ['9:30 PM', 'Dance Party', 'Max drops his first Hebrew House album, with Mashi rapping and Dey leading a drum circle, then DJ Julion takes it home on the dance floor until midnight'],
  ],
  reserve: { eyebrow: 'Giraffes & friends', title: 'Reserve your seat', note: 'All contributions go to paying house staff, cleaning & musicians.' },
  thanks: { eyebrow: 'Thank you, Ben', title: 'Gratitude for the Nehmadi Estate',
    body: "Ben Nehmadi has opened his home in Beverly Hills to the Grateful Giraffes again and again this past year: for our Sacred Journey, for last year's Miracle of Light, for the Joy of Gratitude, and now for this night. Thank you, Ben, for your home and for supporting our community.",
    footer: 'With love, the Grateful Giraffes' },
  nights: [
    ['sacred-journey-2025', 'Sacred Journey', 'Sep 2025'],
    ['miracle-2025', 'Miracle of Light', 'Dec 2025'],
    ['may-2026', 'A night at Ben’s', 'May 2026'],
    ['joy-of-gratitude-2026', 'Joy of Gratitude', 'Oct 2026'],
  ],
  media: 'https://app.grateful.gg/miracle-of-light-dec-12',
};
// helpers every design uses
window.esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// one night's video at a time, handing on to the next; dots pick one
window.oneNight = (root) => {
  const M = window.MOL; let i = 0;
  const v = root.querySelector('video'), cap = root.querySelector('[data-cap]'), when = root.querySelector('[data-when]'), dots = root.querySelector('[data-dots]');
  dots.innerHTML = M.nights.map((n, j) => `<button type="button" aria-label="${esc(n[1])}"></button>`).join('');
  const show = (j) => { i = j; const [k, name, w] = M.nights[j]; v.src = `${M.media}/ben/${k}.mp4`; v.poster = `${M.media}/ben/${k}.jpg`; cap.textContent = name; when.textContent = w;
    [...dots.children].forEach((b, n) => b.classList.toggle('on', n === j)); v.play().catch(() => {}); };
  [...dots.children].forEach((b, n) => b.addEventListener('click', () => show(n)));
  v.addEventListener('ended', () => show((i + 1) % M.nights.length));
  v.muted = true; v.playsInline = true; show(0);
};
// the review bar: back to all options and the switch, in the page's flow (never over it). Hidden inside the chooser's phones.
window.reviewBar = (me) => {
  if (new URLSearchParams(location.search).has('embed')) return;
  const b = document.createElement('div'); b.className = 'rv-bar';
  b.innerHTML = `<a href="./">← All designs</a><span>${['a','b','c','d'].map((k) => `<a href="${k}.html"${k === me ? ' aria-current="page"' : ''}>${k.toUpperCase()}</a>`).join('')}</span>`;
  document.body.prepend(b);
  const s = document.createElement('style');
  s.textContent = `.rv-bar{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 16px;background:#111;color:#fff;font:500 13px/1 system-ui,sans-serif}
  .rv-bar a{color:#fff;text-decoration:none;padding:6px 8px;border-radius:6px}.rv-bar a:hover{background:#333}.rv-bar span{display:flex;gap:4px}
  .rv-bar a[aria-current]{background:#fff;color:#111}`;
  document.head.appendChild(s);
};
