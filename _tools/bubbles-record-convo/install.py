#!/usr/bin/env python3
"""Puts Record convo into the published Bubbles build (Max, 2026-12-03: "you need to do it").

Bubbles' own source is not in any repository, and every publish of Bubbles rewrites bubbles/index.html. This copies
_tools/bubbles-record-convo/record-convo.js to bubbles/record-convo.js and makes sure bubbles/index.html loads it, once,
before Bubbles' own script (so it sees Bubbles' calls from the first one). Safe to run any number of times; the workflow
.github/workflows/bubbles-record-convo.yml runs it after every push that touches bubbles/index.html.

  python3 -I _tools/bubbles-record-convo/install.py          install or refresh
  python3 -I _tools/bubbles-record-convo/install.py --check  exit 1 if something would change (changes nothing)
  python3 -I _tools/bubbles-record-convo/install.py --dev    write the local test page (see dev-boot.js)
"""
import hashlib
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = Path(__file__).resolve().parent / "record-convo.js"
OUT = ROOT / "bubbles" / "record-convo.js"
PAGE = ROOT / "bubbles" / "index.html"
TAG = re.compile(r'[ \t]*<script src="\./record-convo\.js(?:\?v=[0-9a-f]+)?"></script>\n?')
APP_SCRIPT = re.compile(r'([ \t]*)<script type="module"')


def with_tag(html: str, version: str) -> str:
    """The page with exactly one Record convo tag, right before Bubbles' own module script."""
    html = TAG.sub("", html)
    m = APP_SCRIPT.search(html)
    if not m:
        raise SystemExit("bubbles/index.html has no module script: is this still the Bubbles page?")
    tag = f'{m.group(1)}<script src="./record-convo.js?v={version}"></script>\n'
    return html[: m.start()] + tag + html[m.start():]


def main(check: bool) -> int:
    js = SRC.read_bytes()
    version = hashlib.sha256(js).hexdigest()[:10]
    page = PAGE.read_text(encoding="utf-8")
    want = with_tag(page, version)
    changes = []
    if not OUT.exists() or OUT.read_bytes() != js:
        changes.append("bubbles/record-convo.js")
    if want != page:
        changes.append("bubbles/index.html")
    if check:
        print("would change: " + ", ".join(changes) if changes else "Record convo is in place")
        return 1 if changes else 0
    if "bubbles/record-convo.js" in changes:
        OUT.write_bytes(js)
    if "bubbles/index.html" in changes:
        PAGE.write_text(want, encoding="utf-8")
    print("changed: " + ", ".join(changes) if changes else "Record convo is in place")
    return 0


def dev_page() -> int:
    """bubbles/dev-test.html: the Bubbles page with pretend servers in front (dev-boot.js), for this computer only."""
    page = with_tag(PAGE.read_text(encoding="utf-8"), "0de0")
    m = TAG.search(page)
    boot = '    <script src="../_tools/bubbles-record-convo/dev-boot.js"></script>\n'
    (ROOT / "bubbles" / "dev-test.html").write_text(page[: m.start()] + boot + page[m.start():], encoding="utf-8")
    print("wrote bubbles/dev-test.html (never publish it): node _tools/bubbles-record-convo/dev-server.mjs, then /bubbles/dev-test.html?demo=3")
    return 0


if __name__ == "__main__":
    sys.exit(dev_page() if "--dev" in sys.argv[1:] else main("--check" in sys.argv[1:]))
