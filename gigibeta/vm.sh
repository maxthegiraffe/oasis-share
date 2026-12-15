#!/bin/sh
# Gigi's bootcamp in a virtual Mac of its own, beside your real one (Max, 2026-12-15: "they should install tart as well
# ... so they can run it virtually at the same time"). Your own Mac, its Claude and its files are never touched.
#   curl -fsSL https://grateful.gg/gigibeta/vm.sh | sh -s GIGI-XXXX-XXXX
# What it does: installs tart (Cirrus Labs' virtual Mac tool, from its signed GitHub release, checked against its
# checksums), downloads a clean macOS once (about 25 GB), opens it in a window, and runs Gigi's bootcamp line inside it.
# Run it again any time: it reopens the same virtual Mac.
set -e
VM="${GIGI_VM:-gigi-bootcamp}"
IMAGE="${GIGI_VM_IMAGE:-ghcr.io/cirruslabs/macos-tahoe-vanilla:latest}"
LINE_URL="${GIGI_BETA_URL:-https://grateful.gg/gigibeta}/start.sh"
say() { printf '\n  %s\n' "$1"; }

CODE=$(printf '%s' "${1:-}" | LC_ALL=C tr '[:lower:]' '[:upper:]' | LC_ALL=C tr -cd 'A-Z0-9')
case "$CODE" in
  GIGI????????) CODE="GIGI-$(printf '%s' "$CODE" | cut -c5-8)-$(printf '%s' "$CODE" | cut -c9-12)" ;;
  ????????) CODE="GIGI-$(printf '%s' "$CODE" | cut -c1-4)-$(printf '%s' "$CODE" | cut -c5-8)" ;;
  *) say "That line is missing its code. Copy the whole line, code included, and paste it again."; exit 1 ;;
esac

[ "$(uname -m)" = arm64 ] || { say "A virtual Mac needs an Apple silicon Mac (M1 or later). This one is Intel."; exit 1; }
FREE=$(df -g "$HOME" | awk 'NR==2 {print $4}')
if [ "${FREE:-0}" -lt 60 ] && ! { command -v tart >/dev/null 2>&1 && tart list 2>/dev/null | awk '{print $2}' | grep -qx "$VM"; }; then
  say "The virtual Mac needs about 60 GB free, and this Mac has ${FREE} GB. Free some space, then paste the line again."
  exit 1
fi

# tart: the one already here, or its latest signed release, checked against the release's own checksums.
TART=$(command -v tart 2>/dev/null || true)
[ -z "$TART" ] && [ -x "$HOME/Applications/tart.app/Contents/MacOS/tart" ] && TART="$HOME/Applications/tart.app/Contents/MacOS/tart"
if [ -z "$TART" ]; then
  say "Installing tart, the virtual Mac tool..."
  TAG=$(curl -fsSLI -o /dev/null -w '%{url_effective}' https://github.com/cirruslabs/tart/releases/latest | sed 's#.*/tag/##')
  case "$TAG" in [0-9]*.[0-9]*) ;; *) say "I could not reach tart's download page. Check you are online, then paste the line again."; exit 1 ;; esac
  D=$(mktemp -d)
  curl -fsSL "https://github.com/cirruslabs/tart/releases/download/$TAG/tart.tar.gz" -o "$D/tart.tar.gz"
  curl -fsSL "https://github.com/cirruslabs/tart/releases/download/$TAG/tart_${TAG}_checksums.txt" -o "$D/sums.txt"
  if ! (cd "$D" && grep ' tart.tar.gz$' sums.txt | shasum -a 256 -c - >/dev/null 2>&1); then
    rm -rf "$D"; say "tart's download did not match its checksum, so I stopped. Paste the line again in a minute."; exit 1
  fi
  tar -xzf "$D/tart.tar.gz" -C "$D"
  mkdir -p "$HOME/Applications"
  rm -rf "$HOME/Applications/tart.app" && mv "$D/tart.app" "$HOME/Applications/tart.app"
  rm -rf "$D"
  TART="$HOME/Applications/tart.app/Contents/MacOS/tart"
fi

if ! "$TART" list | awk '{print $2}' | grep -qx "$VM"; then
  say "Downloading a clean macOS for the virtual Mac (about 25 GB, once; this is the long part)..."
  "$TART" clone "$IMAGE" "$VM"
  MEM=$(( $(sysctl -n hw.memsize) / 1073741824 ))
  if [ "$MEM" -ge 24 ]; then RAM=8192; else RAM=6144; fi
  "$TART" set "$VM" --cpu 4 --memory "$RAM" --display 1440x900
fi

# Open it in its own window (it keeps running when this Terminal closes), then wait for it to be reachable.
if ! "$TART" list | awk -v v="$VM" '$2==v {print $NF}' | grep -qx running; then
  say "Opening the virtual Mac in its own window..."
  nohup "$TART" run "$VM" >/dev/null 2>&1 &
fi
IP=$("$TART" ip "$VM" --wait 180) || { say "The virtual Mac did not start. Paste the line again."; exit 1; }

# Its published test login (admin / admin) lets this Mac start Gigi's line inside it, as its own user.
ASK=$(mktemp); printf '#!/bin/sh\necho admin\n' > "$ASK"; chmod 700 "$ASK"
inside() {
  SSH_ASKPASS="$ASK" SSH_ASKPASS_REQUIRE=force DISPLAY=:0 ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null \
    -o LogLevel=ERROR -o PubkeyAuthentication=no -o ConnectTimeout=8 admin@"$IP" "$@" </dev/null
}
for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20; do inside true 2>/dev/null && break; sleep 6; done
say "Starting Gigi inside the virtual Mac..."
inside "curl -fsSL '$LINE_URL' | sh -s '$CODE'" || { rm -f "$ASK"; say "Gigi's setup stopped inside the virtual Mac. Paste the line again, or tell Max what it said."; exit 1; }
rm -f "$ASK"
say "Gigi is in the virtual Mac's window now: carry on with her there. Your own Mac is untouched."
say "To come back later, paste this same line again."
echo ""
