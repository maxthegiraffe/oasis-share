#!/usr/bin/env python3
"""Cuts the Oasis app's Gigi into the four looks a Bubbles room draws (Max, 2026-12-03: "look at gigi she looks
different in the app ... its a different gigi").

The room app (published build, no source) shows Gigi as bubbles/gigi/bunch/<mood>.mp4 + .jpg, one per mood (joyful,
grateful, serene, loving), in a round bubble, with a light on her brow that glows with her voice. The app's Gigi
(app.grateful.gg/gigi, src/lib/gigiLive/practices.js in the oasis repo) is the looping portraits at
grateful.gg/gigi/seven/<face> and grateful.gg/gigi/three/<sister>, each with her brow in brows.json. This takes one of
those for each mood, cuts a square around her head and neck (a whole portrait is too small in a bubble), and works out
where her brow lands in the cut, for the light (look.json -> install.py writes bubbles/gigi-look.css).

  python3 _tools/bubbles-gigi-look/make_art.py      needs ffmpeg and Pillow; writes art/ and look.json here

Which face goes with which mood is by the feeling each face was made for (practices.js FEELINGS, SISTERS):
  joyful   seven/singing    "Joyful"
  grateful seven/gratitude  "Grateful", the face you talk with in the app
  serene   seven/humming    "Peace"
  loving   three/heart      Big Heart, "The one who loves"
"""
import json
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
MEDIA = "https://grateful.gg/gigi/"
# the light's colour: the chakra colour of each face's practice (practices.js CHAKRA_COLORS), as on her brow in the app
BLUE, GREEN, VIOLET = "#2f8cff", "#2fd36b", "#b44bff"
# mood -> (portrait, the square cut as fractions of the frame: left, top, size, the light's colour)
LOOKS = {
    "joyful": ("seven/singing", 0.165, 0.0, 0.66, BLUE),
    "grateful": ("seven/gratitude", 0.165, 0.0, 0.66, GREEN),
    "serene": ("seven/humming", 0.165, 0.0, 0.66, VIOLET),
    "loving": ("three/heart", 0.07, 0.0, 0.86, GREEN),
}
VIDEO_PX, STILL_PX = 480, 640


def fetch(url: str, to: Path) -> Path:
    req = urllib.request.Request(url, headers={"user-agent": "bubbles-gigi-look"})
    with urllib.request.urlopen(req, timeout=60) as r:
        to.write_bytes(r.read())
    return to


def main() -> int:
    art = HERE / "art"
    art.mkdir(exist_ok=True)
    look = {}
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        brows = {}
        for folder in ("seven", "three"):
            brows[folder] = json.loads(fetch(f"{MEDIA}{folder}/brows.json", tmp / f"{folder}.json").read_text())
        for mood, (src, left, top, size, color) in LOOKS.items():
            folder, face = src.split("/")
            brow = brows[folder][face]
            still = Image.open(fetch(f"{MEDIA}{src}.jpg", tmp / f"{mood}.jpg")).convert("RGB")
            w, h = still.size
            box = (round(left * w), round(top * h), round((left + size) * w), round((top + size) * h))
            still.crop(box).resize((STILL_PX, STILL_PX), Image.LANCZOS).save(art / f"{mood}.jpg", quality=84, optimize=True, progressive=True)
            loop = fetch(f"{MEDIA}{src}.mp4", tmp / f"{mood}.mp4")
            vw, vh = (int(x) for x in subprocess.run(
                ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", str(loop)],
                check=True, capture_output=True, text=True).stdout.strip().split(","))
            cw = round(size * vw / 2) * 2
            subprocess.run(
                ["ffmpeg", "-v", "error", "-y", "-i", str(loop), "-an",
                 "-vf", f"crop={cw}:{cw}:{round(left * vw)}:{round(top * vh)},scale={VIDEO_PX}:{VIDEO_PX}:flags=lanczos,format=yuv420p",
                 "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-profile:v", "high", "-movflags", "+faststart",
                 str(art / f"{mood}.mp4")], check=True)
            look[mood] = {
                "from": src,
                "brow": [round((brow["x"] - left) / size * 100, 1), round((brow["y"] - top) / size * 100, 1)],
                "color": color,
            }
    (HERE / "look.json").write_text(json.dumps(look, indent=1) + "\n")
    for f in sorted(art.iterdir()):
        print(f"{f.stat().st_size:>8} {f.name}")
    print(json.dumps(look))
    return 0


if __name__ == "__main__":
    sys.exit(main())
