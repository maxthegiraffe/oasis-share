#!/bin/sh
# Gigi's bootcamp from ONE line in Terminal (the line a buyer gets by email):
#   curl -fsSL https://grateful.gg/bootcamp/start.sh | sh -s GIGI-XXXX-XXXX
# It puts Gigi's /bootcamp skill into Claude (~/.claude/skills/bootcamp), then runs Gigi's own setup line, which
# installs Claude, the kit and the tools. The setup app's line and files are not changed by this: it only calls them.
CODE="${1:-}"
BASE="${GIGI_BOOTCAMP_URL:-https://grateful.gg/bootcamp}"
HELPER="${GIGI_HELPER_INSTALL_URL:-https://grateful.gg/gigihelper/install.sh}"
case "$CODE" in
  GIGI-????-????) ;;
  *)
    echo ""
    echo "  That line is missing its code. Copy the whole line from Gigi's email, code included, and paste it again."
    echo ""
    exit 1 ;;
esac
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
sh "$TMP/helper.sh" "$CODE" || exit 1
if [ -f "${GIGI_BOOTCAMP_DEST:-$HOME/.claude/skills/bootcamp}/SKILL.md" ]; then
  echo "  When Gigi says you are ready: open Claude, go to the Code tab, and type /bootcamp"
else
  echo "  One piece did not download. When Gigi says you are ready, open Claude, go to the Code tab, and paste:"
  echo "      Install Gigi's bootcamp from grateful.gg/bootcamp/install"
fi
echo ""
