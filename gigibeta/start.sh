#!/bin/sh
# Gigi's bootcamp from ONE line in Terminal (the line a buyer gets by email):
#   curl -fsSL https://grateful.gg/gigibeta/start.sh | sh -s GIGI-XXXX-XXXX
# It puts Gigi's /bootcamp skill into Claude (~/.claude/skills/bootcamp), then runs Gigi's own setup line, which
# installs Claude, the kit and the tools. The setup app's line and files are not changed by this: it only calls them.
BASE="${GIGI_BOOTCAMP_URL:-https://grateful.gg/gigibeta}"
HELPER="${GIGI_HELPER_INSTALL_URL:-https://grateful.gg/gigibeta/helper.sh}"
# The code the way Gigi's setup app takes it: small letters are fine, and so is whatever came along with it when it was
# copied (a full stop, quotes, spaces).
CODE=$(printf '%s' "${1:-}" | LC_ALL=C tr '[:lower:]' '[:upper:]' | LC_ALL=C tr -cd 'A-Z0-9')
case "$CODE" in
  GIGI????????) CODE="GIGI-$(printf '%s' "$CODE" | cut -c5-8)-$(printf '%s' "$CODE" | cut -c9-12)" ;;
  GIGI????) CODE="" ;;  # half a code: the first part of GIGI-XXXX-XXXX only
  ????????) CODE="GIGI-$(printf '%s' "$CODE" | cut -c1-4)-$(printf '%s' "$CODE" | cut -c5-8)" ;;
  *)
    echo ""
    echo "  That line is missing its code. Copy the whole line from Gigi's email, code included, and paste it again."
    echo ""
    exit 1 ;;
esac
if [ -z "$CODE" ]; then
  echo ""
  echo "  That line is missing its code. Copy the whole line from Gigi's email, code included, and paste it again."
  echo ""
  exit 1
fi
TMP=$(mktemp -d 2>/dev/null || mktemp -d -t gigi)
trap 'rm -rf "$TMP"' EXIT
# The skill first: quietly, and never in the way of the setup itself.
if curl -fsSL "$BASE/install.sh" -o "$TMP/skill.sh" 2>/dev/null; then
  GIGI_BOOTCAMP_QUIET=1 GIGI_BOOTCAMP_URL="$BASE" sh "$TMP/skill.sh" >/dev/null 2>&1 || true
fi
if ! curl -fsSL "$HELPER" -o "$TMP/helper.sh"; then
  echo ""
  echo "  I could not reach Gigi's setup just now. Check you are online, then paste the line again."
  echo ""
  exit 1
fi
# A Wi-Fi that answers every address with its own sign-in page (a hotel, an airport) hands back a web page, not her setup.
if ! head -1 "$TMP/helper.sh" | grep -q '^#!/bin/sh'; then
  echo ""
  echo "  This Wi-Fi is showing its own sign-in page instead of Gigi's setup."
  echo "  Open any web page to sign in to it, then paste the line again."
  echo ""
  exit 1
fi
# GIGI_SELF_SERVE tells her setup app this is the Self-Serve bootcamp: it ends on a Start my bootcamp button that opens
# Claude with the first message typed in, and it puts the skill in itself if the download above did not come through.
GIGI_SELF_SERVE=1 sh "$TMP/helper.sh" "$CODE" || exit 1
echo "  When Gigi finishes setting up your Mac, her bootcamp window opens beside Claude. She takes it from there."
echo ""
