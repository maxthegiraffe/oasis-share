#!/usr/bin/env python3
"""Puts the Oasis app's Gigi into the published Bubbles build (Max, 2026-12-03: "look at gigi she looks different in
the app ... its a different gigi").

Bubbles' own source is not in any repository. Its room draws Gigi from bubbles/gigi/bunch/<mood>.mp4 and .jpg (one look
per mood) with a light on her brow, placed by numbers inside the built script. This:
  - copies art/<mood>.mp4|jpg (the app's Gigi, cut by make_art.py) over bubbles/gigi/bunch/,
  - writes bubbles/gigi-look.css, which puts the light on her brow in each new look, in the colour it has in the app,
  - makes sure bubbles/index.html loads that stylesheet, once, as the last thing in its head.
A publish of Bubbles would bring the old pictures and page back; the workflow .github/workflows/bubbles-record-convo.yml
runs this again after one. Safe to run any number of times.

  python3 -I _tools/bubbles-gigi-look/install.py          install or refresh
  python3 -I _tools/bubbles-gigi-look/install.py --check  exit 1 if something would change (changes nothing)
"""
import hashlib
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
ART = HERE / "art"
MOODS = ("joyful", "grateful", "serene", "loving")   # the four the room app knows (its `io` list)
TAG = re.compile(r'[ \t]*<link rel="stylesheet" href="\./gigi-look\.css(?:\?v=[0-9a-f]+)?" />\n?')
HEAD_END = re.compile(r"([ \t]*)</head>")


def css(look: dict) -> str:
    """The light on her brow, as in the app (src/lib/gigiLive/telepathy.js EYE_CSS): a small bright point in the chakra
    colour of the face she wears, resting softly while she is quiet and swelling with her voice (the room app keeps
    --voice, 0 to 1, on .gigi-look). !important because the room app sets left and top on the element itself."""
    out = [
        "/* Gigi in a Bubbles room looks as she does in the Oasis app. Made by _tools/bubbles-gigi-look/install.py: edit",
        "   look.json or the installer, never this file. */",
        ".gigi-look .gigi-third{width:14%!important;height:14%!important;opacity:calc(.6 + .4 * var(--voice))!important;"
        "transform:translate(-50%,-50%) scale(calc(.7 + .6 * var(--voice)))!important;"
        "background:radial-gradient(closest-side,#fff 0 12%,var(--gigi-eye,#2fd36b) 40%,"
        "color-mix(in srgb,var(--gigi-eye,#2fd36b) 40%,transparent) 62%,transparent 82%)!important}",
    ]
    for mood in MOODS:
        x, y = look[mood]["brow"]
        out.append(f'.gigi-look[data-mood="{mood}"]{{--gigi-eye:{look[mood]["color"]}}}')
        out.append(f'.gigi-look[data-mood="{mood}"] .gigi-third{{left:{x}%!important;top:{y}%!important}}')
    return "\n".join(out) + "\n"


def with_tag(html: str, version: str) -> str:
    """The page with exactly one gigi-look stylesheet, last in the head (after Bubbles' own)."""
    html = TAG.sub("", html)
    m = HEAD_END.search(html)
    if not m:
        raise SystemExit("bubbles/index.html has no </head>: is this still the Bubbles page?")
    tag = f'{m.group(1)}  <link rel="stylesheet" href="./gigi-look.css?v={version}" />\n'
    return html[: m.start()] + tag + html[m.start():]


def plan(root: Path = ROOT) -> dict:
    """Every file this would write, as path -> bytes, only where the file on disk differs."""
    look = json.loads((HERE / "look.json").read_text())
    sheet = css(look).encode()
    page_path = root / "bubbles" / "index.html"
    page = page_path.read_text(encoding="utf-8")
    want = {root / "bubbles" / "gigi-look.css": sheet,
            page_path: with_tag(page, hashlib.sha256(sheet).hexdigest()[:10]).encode()}
    for mood in MOODS:
        for ext in ("mp4", "jpg"):
            want[root / "bubbles" / "gigi" / "bunch" / f"{mood}.{ext}"] = (ART / f"{mood}.{ext}").read_bytes()
    return {p: b for p, b in want.items() if not p.exists() or p.read_bytes() != b}


def main(check: bool) -> int:
    changes = plan()
    names = ", ".join(sorted(str(p.relative_to(ROOT)) for p in changes))
    if check:
        print("would change: " + names if changes else "Gigi's look is in place")
        return 1 if changes else 0
    for p, b in changes.items():
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(b)
    print("changed: " + names if changes else "Gigi's look is in place")
    return 0


if __name__ == "__main__":
    sys.exit(main("--check" in sys.argv[1:]))
