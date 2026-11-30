#!/usr/bin/env python3
"""grateful.gg/events link preview, rebuilt from the live calendar (Max, 2026-11-19: "events preview should be next up
with dates and change dynamically"). Run daily by .github/workflows/events-card.yml, or by hand: python3 scripts/events_card.py

Reads the public calendar feed (the app's getFallGatherings, the same one /events reads; no sign-in) and takes the next
TWO listed gatherings by Pacific date (Max, 2026-11-30: the card should show Cosmic Concert and Miracle of Light, the
next two). The card is square, 1080x1080, image first (Max, 2026-11-22, the Night Hum shape and look B): each
gathering's own art fills half the card with only its name on it, two-tone (Bricolage Grotesque ExtraBold cream, then
an Instrument Serif italic part in amber) over a soft dark shade. Dates, times and places go in the link's title and
description, never on the card.

Writes events/cover-<hash>.jpg (a new name whenever it changes, since chat apps cache a preview by its image URL),
points events/index.html at it, and removes the previous generated cover. app.grateful.gg/events shows the same preview
(the edge copies grateful.gg/events/). No change, no write.

Each panel's art, first that exists: the gathering's own image, its plate on the app (/events-plates/<key>.jpg, or the
key without its date), else its own grateful.gg card (the art side of an old wide one). No em or en dashes anywhere.
"""
import datetime, glob, hashlib, io, json, os, re, sys, urllib.request
from zoneinfo import ZoneInfo
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EV, FONTS = os.path.join(ROOT, 'events'), os.path.join(ROOT, 'scripts', 'fonts')
APP_ID = '69882c256690d6f8c4ce18bf'  # public: it ships in the app's own JS
FEED = f'https://app.grateful.gg/api/apps/{APP_ID}/functions/getFallGatherings'
UA = {'User-Agent': 'Mozilla/5.0 (grateful.gg events card)'}
N, S, GAP = 2, 1080, 8                       # two gatherings, a square card, a thin seam between them
CREAM, AMBER, SCRIM = (251, 243, 230), (242, 179, 74), (12, 9, 6)
BOLD, ITAL = os.path.join(FONTS, 'BricolageGrotesque-ExtraBold.ttf'), os.path.join(FONTS, 'InstrumentSerif-Italic.ttf')
MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
# Art picked by hand, by the key without its date: (picture, how much of the panel's height it fills from the top; under
# 1 keeps a whole figure above the name, the rest is its own sky). Max, 2026-11-30: Miracle of Light shows the giraffe
# like on its landing page, not the menorah.
ART = {
    'miracle-of-light': ('https://app.grateful.gg/events-plates/miracle-of-light-giraffe.jpg', 0.7),
}


def fetch(url, data=None):
    req = urllib.request.Request(url, data=data, headers={**UA, **({'Content-Type': 'application/json'} if data else {})})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def next_up(n=N):
    cards = json.loads(fetch(FEED, b'{}')).get('cards') or []
    today = datetime.datetime.now(ZoneInfo('America/Los_Angeles')).date().isoformat()
    ok = [c for c in cards if not c.get('unlisted') and not c.get('date_tbd') and (c.get('date') or '') >= today]
    ok.sort(key=lambda c: (c['date'], c.get('time') or ''))
    return ok[:n]


def bare_key(c):
    key = c.get('fall_key') or c.get('id') or ''
    return key, re.sub(r'-(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)-\d{1,2}$', '', key)


def art(c):
    key, bare = bare_key(c)
    pick = ART.get(key) or ART.get(bare)
    tries = [pick[0] if pick else None, c.get('image_url'), f'https://app.grateful.gg/events-plates/{key}.jpg']
    if bare != key: tries.append(f'https://app.grateful.gg/events-plates/{bare}.jpg')
    for u in filter(None, tries):
        try:
            im = Image.open(io.BytesIO(fetch(u))).convert('RGB')
            if im.width >= 300: return im
        except Exception:
            pass
    route = c.get('route') or f'/{key}'
    slug = route[3:] if route.startswith('/p/') else route.strip('/')
    page = fetch(f'https://grateful.gg/{slug}/').decode('utf-8', 'replace')
    og = re.search(r'og:image" content="([^"]+)"', page).group(1)
    im = Image.open(io.BytesIO(fetch(og))).convert('RGB')
    if im.width > im.height * 1.3:   # an old wide card: keep the art side, clear of its words
        im = im.crop((int(im.width * 0.72), 0, im.width, im.height))
    return im


def tile(im, w, h):
    r = max(w / im.width, h / im.height)
    im = im.resize((int(im.width * r) + 1, int(im.height * r) + 1), Image.LANCZOS)
    x, y = (im.width - w) // 2, (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))


def name(c):
    """The gathering's name without its subtitle ("Good Night with Ben Gleib · Live Taping" -> "Good Night with Ben Gleib")."""
    t = re.sub(r'\s+', ' ', str(c.get('title') or '')).strip()
    return re.split(r'\s*[:·(]\s*', t)[0] or str(c.get('city') or '')


def two_tone(n):
    """Night Hum split: the heavy part, then the italic part ("Cosmic|Concert", "The Miracle of|Light", "Good Night|with Ben Gleib")."""
    if ' with ' in n:
        a, b = n.split(' with ', 1)
        return a, 'with ' + b
    w = n.split()
    return ' '.join(w[:-1]), w[-1] if w else ''


def wrap(d, text, f, width):
    lines, cur = [], ''
    for w in text.split():
        t = f'{cur} {w}'.strip()
        if cur and d.textlength(t, font=f) > width: lines.append(cur); cur = w
        else: cur = t
    return lines + ([cur] if cur else [])


def fit_top(src, w, h, fill):
    """The whole picture across the top `fill` of the panel, fading into its own sky (blurred, from the same picture) below."""
    sky = tile(src, w, h).filter(ImageFilter.GaussianBlur(28))
    fh = int(h * fill)
    fg = src.resize((max(w, int(src.width * fh / src.height)), fh), Image.LANCZOS)
    x = (fg.width - w) // 2
    fg = fg.crop((x, 0, x + w, fh))
    fade = Image.linear_gradient('L').resize((1, fh)).point(lambda v: 255 - int(255 * max(0.0, (v / 255 - 0.86) / 0.14)))
    sky.paste(fg, (0, 0), fade.resize((w, fh)))
    return sky


def panel(c, w, h):
    src = art(c)
    pick = ART.get(bare_key(c)[0]) or ART.get(bare_key(c)[1])
    im = (fit_top(src, w, h, pick[1]) if pick and pick[1] < 1 else tile(src, w, h)).convert('RGBA')
    ramp = Image.linear_gradient('L').resize((1, h))                       # 0 at the top, 255 at the bottom
    shade = ramp.point(lambda v: int(248 * max(0.0, (v / 255 - 0.38) / 0.62) ** 1.1)).resize((w, h))
    dark = Image.new('RGBA', (w, h), SCRIM + (255,)); dark.putalpha(shade)
    im = Image.alpha_composite(im, dark)
    d = ImageDraw.Draw(im)
    a, b = two_tone(name(c))
    pad = 44; maxw = w - 2 * pad
    for size in (96, 88, 80, 72, 64, 56):
        fa, fb = ImageFont.truetype(BOLD, size), ImageFont.truetype(ITAL, int(size * 1.18))
        la, lb = (wrap(d, a, fa, maxw) if a else []), wrap(d, b, fb, maxw)
        if len(la) <= 2 and len(lb) <= 2 and all(d.textlength(t, font=fa) <= maxw for t in la) \
                and all(d.textlength(t, font=fb) <= maxw for t in lb):
            break
    rows = [(t, fa, CREAM, int(size * 0.94)) for t in la] + [(t, fb, AMBER, int(size * 1.04)) for t in lb]
    y = h - pad - int(size * 0.18) - sum(r[3] for r in rows)                # bottom left, clear of the faces up top
    for t, f, col, lh in rows:
        y += lh
        d.text((pad, y), t, font=f, fill=col, anchor='ls')
    return im.convert('RGB')


def draw(events):
    card = Image.new('RGB', (S, S), SCRIM)
    n = len(events)
    pw = (S - GAP * (n - 1)) // n
    for i, c in enumerate(events):
        x = i * (pw + GAP) if i < n - 1 else S - pw
        card.paste(panel(c, pw, S), (x, 0))
    return card


def when(c):
    dt = datetime.date.fromisoformat(c['date'][:10])
    return f"{dt.strftime('%a')} {MON[dt.month - 1]} {dt.day}"


def detail(c):
    t = re.sub(r':00(?=\s*[AP]M)', '', str(c.get('time') or '')).strip()
    city = str(c.get('city') or '').split(',')[0].strip()
    where = ' online' if city.lower() == 'online' or c.get('event_type') == 'virtual' else (f' in {city}' if city else '')
    only = ', Giraffes only' if c.get('access') == 'giraffes_only' else ''
    return f"{name(c)}{' at ' + t if t else ''}{where}{only}."


def main():
    events = next_up()
    if len(events) < 2:
        print('fewer than 2 upcoming gatherings; keeping the current card'); return
    # Named after what it shows (the gatherings and this script), not its bytes: JPEG output differs between machines,
    # and a new name with the same picture would make chats re-fetch for nothing.
    what = json.dumps([[c.get(k) for k in ('fall_key', 'date', 'time', 'city', 'access', 'title', 'image_url', 'route')]
                       for c in events])
    cover = f"cover-{hashlib.sha1((what + open(__file__, encoding='utf-8').read()).encode()).hexdigest()[:10]}.jpg"
    page = os.path.join(EV, 'index.html')
    html = open(page, encoding='utf-8').read()
    if f'/events/{cover}' in html:
        print('no change:', cover); return
    out = io.BytesIO(); draw(events).save(out, 'JPEG', quality=86, optimize=True, progressive=True)
    open(os.path.join(EV, cover), 'wb').write(out.getvalue())
    for old in glob.glob(os.path.join(EV, 'cover-*.jpg')):
        if os.path.basename(old) != cover: os.remove(old)
    title = ' · '.join(f'{name(c)}, {when(c)}' for c in events)
    desc = "What's coming up with the Grateful Giraffes. " + ' '.join(detail(c) for c in events) + \
        ' RSVP in the Oasis and bring a friend.'
    alt = ' and '.join(name(c) for c in events)
    title, desc, alt = (re.sub(r'\s*[–—]\s*', ', ', s) for s in (title, desc, alt))
    img = f'https://grateful.gg/events/{cover}'
    subs = [(r'(<meta property="og:image" content=")[^"]*', img), (r'(<meta property="og:image:secure_url" content=")[^"]*', img),
            (r'(<meta name="twitter:image" content=")[^"]*', img), (r'(<meta property="og:title" content=")[^"]*', title),
            (r'(<meta name="twitter:title" content=")[^"]*', title), (r'(<meta property="og:description" content=")[^"]*', desc),
            (r'(<meta name="twitter:description" content=")[^"]*', desc), (r'(<meta property="og:image:alt" content=")[^"]*', alt),
            (r'(<meta property="og:image:width" content=")[^"]*', str(S)), (r'(<meta property="og:image:height" content=")[^"]*', str(S)),
            (r'(<title>)[^<]*', "What's coming up · Grateful Giraffes · The Oasis")]
    for pat, val in subs:
        html, k = re.subn(pat, lambda m: m.group(1) + val.replace('&', '&amp;').replace('"', '&quot;'), html, count=1)
        if not k: sys.exit(f'events/index.html is missing {pat}')
    open(page, 'w', encoding='utf-8').write(html)
    print('new card', cover, '|', ' / '.join(f"{c['date']} {c.get('fall_key')}" for c in events))
    print('title:', title); print('desc:', desc)


if __name__ == '__main__':
    main()
