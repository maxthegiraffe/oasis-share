#!/bin/sh
# The Oasis editor on your Mac, from one line in Terminal (Max, 2026-12-30: so Julian's Claude puts every video into the editor and
# he reviews it before anything renders):
#   curl -fsSL https://grateful.gg/oasis/editor.sh | sh
# It installs (or updates) The Oasis app, puts the editor in ~/Oasis Editor, gives it its own Python with Pillow and numpy, tells
# the app where the editor is, adds the oasis-editor skill to Claude Code with a line in ~/.claude/CLAUDE.md, and builds a short
# sample film. Your films in ~/Oasis Editor/projects are never touched by an update. It never asks for a password.
set -e
# the whole script is read before any of it runs: under `curl | sh` a command that reads its input (ffmpeg) would eat the rest
main() {
  KIT_VERSION="1.0.0"
  BASE="https://axysrawypndwfzruqkdh.supabase.co/storage/v1/object/public/public/oasis"
  KIT_ZIP="${OASIS_EDITOR_ZIP:-$BASE/oasis-editor-kit-$KIT_VERSION.zip}"
  KIT="${OASIS_EDITOR_DIR:-$HOME/Oasis Editor}"
  APPDATA="$HOME/Library/Application Support/The Oasis"
  say() { printf "  %s\n" "$1"; }
  echo ""
  say "Setting up the Oasis editor..."

  # 1. ffmpeg and Python
  PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"; export PATH
  if ! command -v ffmpeg >/dev/null 2>&1; then
    if command -v brew >/dev/null 2>&1; then say "Installing ffmpeg with Homebrew (a few minutes)..."; brew install ffmpeg </dev/null >/dev/null
    else say "The editor needs ffmpeg. Install Homebrew from https://brew.sh, then run: brew install ffmpeg. Then run this line again."; exit 1; fi
  fi
  PY="$(command -v python3 || true)"
  if [ -z "$PY" ] || ! "$PY" -c "import sys; sys.exit(0 if sys.version_info >= (3, 9) else 1)" 2>/dev/null; then
    say "The editor needs Python 3.9 or newer. Run: xcode-select --install (or brew install python), then run this line again."; exit 1
  fi

  # 2. The Oasis app, 0.6.0 or newer (the editor shows inside it)
  if [ -z "${OASIS_SKIP_APP:-}" ]; then
    APP=""; for d in /Applications "$HOME/Applications"; do [ -d "$d/The Oasis.app" ] && APP="$d/The Oasis.app" && break; done
    V=""; [ -n "$APP" ] && V="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' "$APP/Contents/Info.plist" 2>/dev/null || true)"
    if [ -z "$APP" ] || [ "$(printf '%s\n0.6.0\n' "$V" | sort -V | head -1)" != "0.6.0" ]; then
      say "Installing The Oasis app..."
      curl -fsSL https://grateful.gg/oasis/install.sh | OASIS_NO_OPEN=1 sh >/dev/null
    fi
  fi

  # 3. The kit (everything but your films is replaced)
  TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
  case "$KIT_ZIP" in http*) curl -fsSL "$KIT_ZIP" -o "$TMP/kit.zip" ;; *) cp "$KIT_ZIP" "$TMP/kit.zip" ;; esac
  ditto -x -k "$TMP/kit.zip" "$TMP/x"
  SRC="$(find "$TMP/x" -maxdepth 1 -type d -name 'oasis-editor-kit-*' | head -1)"
  [ -n "$SRC" ] || { say "The download was not the editor kit."; exit 1; }
  mkdir -p "$KIT/projects"
  for item in "$SRC"/* "$SRC"/.[!.]*; do
    [ -e "$item" ] || continue
    name="$(basename "$item")"
    [ "$name" = "projects" ] && continue
    rm -rf "$KIT/$name"; cp -R "$item" "$KIT/$name"
  done
  printf "%s\n" "$KIT/public" > "$KIT/oasis-dev/app/.public"
  xattr -dr com.apple.quarantine "$KIT" 2>/dev/null || true

  # 4. Its own Python, so nothing else on the Mac changes
  if [ ! -x "$KIT/.venv/bin/python3" ]; then "$PY" -m venv "$KIT/.venv"; fi
  "$KIT/.venv/bin/python3" -m pip install -q --disable-pip-version-check pillow numpy </dev/null

  # 5. Tell the app where the editor is (a Mac that already has another editor keeps it)
  mkdir -p "$APPDATA"
  CFG="$APPDATA/editor.json"
  if [ -f "$CFG" ] && ! grep -q "\"$KIT\"" "$CFG" && [ -z "${OASIS_EDITOR_FORCE:-}" ]; then
    say "This Mac already has an editor set up ($CFG); left as it is."
  else
    "$KIT/.venv/bin/python3" -c "import json,sys; json.dump({'dir': sys.argv[1], 'python': sys.argv[1] + '/.venv/bin/python3', 'port': 5345, 'engine_port': 5341}, open(sys.argv[2], 'w'), indent=1)" "$KIT" "$CFG"
  fi

  # 6. Claude Code: the skill, and one rule in ~/.claude/CLAUDE.md
  mkdir -p "$HOME/.claude/skills/oasis-editor"
  cp "$KIT/skill/SKILL.md" "$HOME/.claude/skills/oasis-editor/SKILL.md"
  MD="$HOME/.claude/CLAUDE.md"
  touch "$MD"
  if ! grep -q "oasis-editor:start" "$MD"; then
    cat >> "$MD" <<'EOF'

<!-- oasis-editor:start -->
# Every video goes to the Oasis editor first
Before any render of a video (a full cut, a quick cut, a preview, a phone copy), put the cut into the Oasis editor with the
`oasis-editor` skill and tell me it is there. Render only after I have watched it and said the cut is right.
<!-- oasis-editor:end -->
EOF
  fi

  # 7. A sample film, so you can see it work
  EX="$KIT/examples"; mkdir -p "$EX"
  for i in 1 2 3; do
    [ -f "$EX/clip$i.mp4" ] && continue
    ffmpeg -nostdin -v error -y -f lavfi -i "testsrc2=size=1080x1920:rate=30:duration=4" -f lavfi -i "sine=frequency=$((220*i)):duration=4" \
      -vf "hue=h=$((i*100))" -c:v libx264 -pix_fmt yuv420p -c:a aac -shortest "$EX/clip$i.mp4" </dev/null
  done
  cat > "$EX/welcome.json" <<EOF
{"film": "welcome", "title": "Welcome to the editor",
 "shots": [
  {"src": "$EX/clip1.mp4", "in": 0, "out": 3, "title": "One", "captions": [{"text": "This plays straight from the clips", "from": 0.2, "to": 2.8}]},
  {"src": "$EX/clip2.mp4", "in": 0.5, "out": 3.5, "title": "Two", "captions": [{"text": "Drag an edge to trim\nWrite a note on any scene", "from": 0.2, "to": 2.8}]},
  {"src": "$EX/clip3.mp4", "in": 1, "out": 4, "title": "Three", "captions": [{"text": "Nothing renders until you say so", "from": 0.2, "to": 2.8}]}
 ]}
EOF
  "$KIT/.venv/bin/python3" "$KIT/live/make_film.py" "$EX/welcome.json" </dev/null >/dev/null

  say "Done. The editor is in $KIT, and Claude Code has the oasis-editor skill."
  if [ -z "${OASIS_NO_OPEN:-}" ] && [ -z "${OASIS_SKIP_APP:-}" ]; then
    if pgrep -x "The Oasis" >/dev/null 2>&1; then
      osascript -e 'tell application "The Oasis" to quit' >/dev/null 2>&1 || true
      i=0; while pgrep -x "The Oasis" >/dev/null 2>&1 && [ $i -lt 10 ]; do sleep 1; i=$((i+1)); done
    fi
    say "Opening the sample film in The Oasis (sign in first if it asks)."
    open -a "The Oasis" --args "oasis://editor/welcome" 2>/dev/null || true
  fi
  echo ""
}
main "$@"
