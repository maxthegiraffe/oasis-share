#!/bin/sh
# Gigi Helper, installed from Terminal (Max, 2026-11-05: students must never hit Apple's "can't be opened" box).
# Files that curl fetches never get the download tag that makes macOS block an app, so she just opens.
#   curl -fsSL https://grateful.gg/gigil2/helper.sh | sh -s GIGI-XXXX-XXXX
# 2026-12-08: a Mac she can't run on, a download that isn't her, or a Mac that won't open her is said in her own words
# (it used to print "Done. Opening now." and stop there), and the copy already on the Mac stays until the new one is whole.
CODE="${1:-}"
ZIP_URL="${GIGI_ZIP_URL:-https://grateful.gg/gigil2/Gigi-Helper.zip}"
DEST="$HOME/Applications"
APP="$DEST/Gigi Helper.app"
NEEDS=14   # the oldest macOS she opens on (LSMinimumSystemVersion in Info.plist)

say() { echo ""; for l in "$@"; do echo "  $l"; done; echo ""; }

echo ""
echo "  Hi, it's Gigi. Getting myself onto your Mac..."
if [ "$(uname -s 2>/dev/null)" != "Darwin" ]; then
  say "This line is for a Mac. On a Windows PC, use the other line in my email."
  exit 1
fi
V=$(sw_vers -productVersion 2>/dev/null || echo "")
M=${V%%.*}
case "$M" in ''|*[!0-9]*) M=$NEEDS ;; esac
if [ "$M" -lt "$NEEDS" ]; then
  say "This Mac is on macOS $V, and I need macOS $NEEDS or newer." \
      "Update it in System Settings, General, Software Update, then paste my line again." \
      "If this Mac can't update that far, reply to my email and I'll help."
  exit 1
fi
if ! mkdir -p "$DEST" 2>/dev/null || [ ! -w "$DEST" ]; then
  say "This Mac won't let me into your Applications folder. It may be managed by your company." \
      "Reply to my email and I'll help."
  exit 1
fi
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
if ! curl -fsSL "$ZIP_URL" -o "$TMP/gigi.zip"; then
  say "I couldn't download myself just now. Check you're online, then paste my line again."
  exit 1
fi
mkdir "$TMP/x"
if ! ditto -x -k "$TMP/gigi.zip" "$TMP/x" 2>/dev/null || [ ! -x "$TMP/x/Gigi Helper.app/Contents/MacOS/GigiHelper" ]; then
  say "What came down wasn't me. This Wi-Fi may be showing its own sign-in page:" \
      "open any web page to sign in to it, then paste my line again."
  exit 1
fi
pkill -x GigiHelper 2>/dev/null || true
if [ -e "$APP" ] && ! mv "$APP" "$TMP/old.app"; then
  say "I couldn't replace the copy of me that's already here. Quit Gigi Helper, then paste my line again."
  exit 1
fi
if ! mv "$TMP/x/Gigi Helper.app" "$DEST/"; then
  [ -e "$TMP/old.app" ] && mv "$TMP/old.app" "$APP"
  say "I couldn't put myself in your Applications folder. Reply to my email and I'll help."
  exit 1
fi
xattr -dr com.apple.quarantine "$APP" 2>/dev/null || true
# Her new picture in place of an old one: without this the Dock keeps an empty square for her (seen on the test Mac, 12-22).
touch "$APP"
/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister -f "$APP" >/dev/null 2>&1 || true
# Her card opens on the right (Max, 12-22), so this window goes to the left and ends before it: neither hides the other (11-11).
[ -t 1 ] && [ "${TERM_PROGRAM:-}" = "Apple_Terminal" ] && printf '\033[3;20;60t\033[8;30;80t\033[4;460;640t'
if [ -n "${GIGI_NO_OPEN:-}" ]; then exit 0; fi
# The bootcamp's own line (grateful.gg/bootcamp/start.sh) sets this: a Self-Serve bootcamp, so she ends her setup by
# opening /bootcamp in Claude.
SS=""
[ -n "${GIGI_SELF_SERVE:-}" ] && SS="--self-serve"
# A test Mac points her bootcamp window at a chat route of our own (plan 2026-12-09-battle-test-demo).
[ -n "${GIGI_BOOTCAMP_CHAT_URL:-}" ] && defaults write gg.grateful.gigihelper bootcampChatURL "$GIGI_BOOTCAMP_CHAT_URL"
if [ -n "$CODE" ]; then open -n "$APP" --args --code "$CODE" $SS; else open "$APP" --args $SS; fi || {
  say "I'm on your Mac, but it wouldn't open me. Reply to my email with what it says above, and I'll sort it out."
  exit 1
}
echo "  Done. I'm open now. You can close this window."
echo ""
