#!/bin/sh
# Gigi's bootcamp: adds the /bootcamp skill to Claude on this computer.
#   curl -fsSL https://grateful.gg/bootcamp/install.sh | sh
# It adds one folder, ~/.claude/skills/bootcamp, and changes nothing else. Nothing is sent anywhere.
set -eu
if [ "${CLAUDE_CODE_REMOTE:-}" = "true" ]; then
  echo "GIGI BOOTCAMP NOT INSTALLED: this session is running in the cloud, not on the person's own computer."
  echo "Claude: tell them to start a new session set to run on this computer (Local), and ask again there."
  exit 1
fi
BASE="${GIGI_BOOTCAMP_URL:-https://grateful.gg/bootcamp}"
DEST="${GIGI_BOOTCAMP_DEST:-$HOME/.claude/skills/bootcamp}"
case "$DEST" in
  */bootcamp) ;;
  *) echo "GIGI BOOTCAMP NOT INSTALLED: the folder to install into must be named bootcamp. Nothing was changed."; exit 1 ;;
esac
if [ -e "$DEST" ] && [ ! -d "$DEST" ]; then
  echo "GIGI BOOTCAMP NOT INSTALLED: something that is not a folder is in the way at $DEST. Nothing was changed."; exit 1
fi
TMP=$(mktemp -d 2>/dev/null || mktemp -d -t gigi)
trap 'rm -rf "$TMP"' EXIT
if ! curl -fsSL "$BASE/gigi-bootcamp.tar.gz" -o "$TMP/b.tgz"; then
  echo "GIGI BOOTCAMP NOT INSTALLED: the download did not come through. Nothing was changed."
  echo "Claude: check they are online, wait a minute, and try once more."
  exit 1
fi
mkdir -p "$TMP/x"
OK=yes
tar -xzf "$TMP/b.tgz" -C "$TMP/x" 2>/dev/null || OK=no
for f in SKILL.md VERSION scripts/progress.py steps/1-learn.md steps/2-setup.md steps/3-business.md steps/4-connect.md steps/5-build.md steps/6-run.md reference/week.md; do
  [ -s "$TMP/x/bootcamp/$f" ] || OK=no
done
if [ "$OK" != yes ]; then
  echo "GIGI BOOTCAMP NOT INSTALLED: the download is damaged or incomplete. Nothing was changed."
  echo "Claude: wait a minute and try once more."
  exit 1
fi
mkdir -p "$(dirname "$DEST")"
rm -rf "$DEST.old"
if [ -d "$DEST" ]; then mv "$DEST" "$DEST.old"; fi
if ! mv "$TMP/x/bootcamp" "$DEST"; then
  [ -d "$DEST.old" ] && mv "$DEST.old" "$DEST"
  echo "GIGI BOOTCAMP NOT INSTALLED: could not put the folder in place. Nothing was changed."; exit 1
fi
rm -rf "$DEST.old"
if [ -n "${GIGI_BOOTCAMP_QUIET:-}" ]; then exit 0; fi   # started from the one-line setup: nobody is reading this yet
echo "GIGI BOOTCAMP INSTALLED, version $(cat "$DEST/VERSION" 2>/dev/null || echo unknown), in: $DEST"
if ! command -v python3 >/dev/null 2>&1 && ! command -v python >/dev/null 2>&1 && ! command -v py >/dev/null 2>&1; then
  echo "NOTE: no Python was found on this computer. Gigi's progress tracker needs it. It comes with Gigi's setup app:"
  echo "Claude: tell them plainly, and that the setup email from Gigi installs it. Then read SKILL.md anyway and follow its advice for this case."
fi
echo "Claude: read $DEST/SKILL.md now and begin the bootcamp with the person, as if they had typed /bootcamp."
echo "In any later session they just type /bootcamp."
