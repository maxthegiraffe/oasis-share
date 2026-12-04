#!/usr/bin/env python3
"""python3 -I _tools/bubbles-gigi-look/test_install.py  (no test runner needed)"""
import importlib.util
import json
import re
import shutil
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("gigi_look_install", HERE / "install.py")
I = importlib.util.module_from_spec(spec)
spec.loader.exec_module(I)

PAGE = """<!doctype html>
<html lang="en">
  <head>
    <script src="./record-convo.js?v=abc"></script>
    <script type="module" crossorigin src="./assets/main-X.js"></script>
    <link rel="stylesheet" crossorigin href="./assets/app-X.css">
  </head>
  <body><div id="root"></div></body>
</html>
"""

# the tag goes in once, last in the head (after Bubbles' own stylesheet), and a second run changes nothing
once = I.with_tag(PAGE, "1111111111")
assert once.count("gigi-look.css") == 1
assert once.index("app-X.css") < once.index("gigi-look.css") < once.index("</head>")
assert I.with_tag(once, "1111111111") == once
# a new version replaces the old tag
assert I.with_tag(once, "2222222222").count("gigi-look.css") == 1 and "2222222222" in I.with_tag(once, "2222222222")
# a publish of Bubbles (a page without the tag) gets it back, and nothing else in the page changes
assert I.TAG.sub("", once) == PAGE

# every mood the room app knows has its pictures and its numbers
look = json.loads((HERE / "look.json").read_text())
assert set(look) == set(I.MOODS)
for mood in I.MOODS:
    for ext in ("mp4", "jpg"):
        f = HERE / "art" / f"{mood}.{ext}"
        assert f.exists() and 20_000 < f.stat().st_size < 600_000, f
    x, y = look[mood]["brow"]
    assert 30 < x < 70 and 10 < y < 45, (mood, x, y)          # her brow is in the upper middle of the bubble
    assert re.fullmatch(r"#[0-9a-f]{6}", look[mood]["color"])

sheet = I.css(look)
for mood in I.MOODS:
    x, y = look[mood]["brow"]
    assert f'.gigi-look[data-mood="{mood}"] .gigi-third{{left:{x}%!important;top:{y}%!important}}' in sheet
assert sheet.count("{") == sheet.count("}")

# on a copy of a Bubbles folder: the first run writes everything, the second nothing
with tempfile.TemporaryDirectory() as tmp:
    root = Path(tmp)
    (root / "bubbles" / "gigi" / "bunch").mkdir(parents=True)
    (root / "bubbles" / "index.html").write_text(PAGE)
    (root / "bubbles" / "gigi" / "bunch" / "joyful.mp4").write_bytes(b"old")
    first = I.plan(root)
    assert len(first) == 2 + 2 * len(I.MOODS), sorted(p.name for p in first)
    for p, b in first.items():
        p.write_bytes(b)
    assert I.plan(root) == {}
    assert (root / "bubbles" / "gigi" / "bunch" / "joyful.mp4").read_bytes() == (HERE / "art" / "joyful.mp4").read_bytes()
    # a publish brings the old page and one old picture back: only those are written again
    (root / "bubbles" / "index.html").write_text(PAGE)
    (root / "bubbles" / "gigi" / "bunch" / "serene.jpg").write_bytes(b"old")
    again = I.plan(root)
    assert sorted(p.name for p in again) == ["index.html", "serene.jpg"]

print("ok")
