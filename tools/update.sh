#!/bin/sh
# Termux: one command for a whole update. Waits for the build of the current commit on GitHub, downloads it, signs the five apps
# with the family key and installs them.
#   sh tools/update.sh
# Needs the GitHub CLI (pkg install gh, then gh auth login once). The key password is asked and never stored.
# Install: with adb connected to this phone (wireless debugging) the apps install with no prompts;
# otherwise Android's installer opens for each app and you tap Install.
set -eu
cd "$(dirname "$0")/.."
command -v gh >/dev/null 2>&1 || { echo "The GitHub CLI is missing: pkg install gh, then gh auth login" >&2; exit 1; }
VNAME=$(sed -n 's/^versionName=//p' version.properties)
DEST="${MF_DEST:-$HOME/storage/downloads/Meridian-$VNAME}"

# The build that belongs to THIS commit. Right after a push GitHub needs a few seconds to register the new build, and the
# newest one in the list is still the previous commit's: taking that one installs the old apps again.
# 3.0.00: the branch you are on (main for a release, 300-foundation for a test build): its build, signed and installed the same way
SHA=$(git rev-parse HEAD)
BRANCH=$(git branch --show-current); [ -n "$BRANCH" ] || BRANCH=main
[ "$(git rev-parse "origin/$BRANCH" 2>/dev/null)" = "$SHA" ] || echo "Note: this commit is not pushed yet (git push), so GitHub has no build for it."
echo "Looking for the build of commit $(git rev-parse --short HEAD)..."
RUN=""; i=0
while [ -z "$RUN" ] && [ $i -lt 40 ]; do
  RUN=$(gh run list --workflow build --branch "$BRANCH" --limit 10 --json databaseId,headSha --jq ".[] | select(.headSha == \"$SHA\") | .databaseId" 2>/dev/null | head -n 1)
  [ -n "$RUN" ] || { i=$((i+1)); sleep 3; }
done
[ -n "$RUN" ] || { echo "GitHub has no build for commit $(git rev-parse --short HEAD) after two minutes. Is it pushed? Nothing was installed." >&2; exit 1; }
echo "Build $RUN. Waiting until it is finished (about 8 minutes)..."
# every CI step shows live while the release waits for the build
# GitHub's API sometimes answers 500 for a moment: the watch then stops though the build goes on. So the build's own result
# decides, not the watch: watch again while it runs (up to 5 times), go on when it succeeded, stop only when it failed.
n=0
while :; do
  gh run watch "$RUN" --exit-status --interval 10 && break
  n=$((n+1))
  ST=$(gh run view "$RUN" --json status,conclusion --jq '.status + " " + (.conclusion // "")' 2>/dev/null || echo "unknown")
  case "$ST" in
    "completed success") break ;;
    completed*) echo "The build failed ($ST). Open the Actions tab to see why; nothing was installed." >&2; exit 1 ;;
  esac
  [ $n -lt 5 ] || { echo "GitHub did not answer about build $RUN ($ST). Run sh tools/update.sh again in a minute; nothing was installed." >&2; exit 1; }
  echo "GitHub did not answer for a moment ($ST); watching build $RUN again..."; sleep 10
done

sh tools/sign-all.sh --gh "$RUN"

# Verify every signed APK and the shared family certificate BEFORE installing anything.
PIN="$PWD/tools/family-cert.sha256"
[ -s "$PIN" ] || { echo "Missing tools/family-cert.sha256; refusing installation." >&2; exit 1; }
python3 - "$PWD/tools" "$DEST" "$VNAME" "$PIN" <<'PYVERIFY'
import os, sys
sys.path.insert(0, sys.argv[1])
from apksign import verify_v2
from cryptography.hazmat.primitives import hashes
folder, version, pin = sys.argv[2], sys.argv[3], sys.argv[4]
expected = open(pin, encoding="utf-8").read().strip().replace(":", "").upper()
seen = set()
for app in ("core", "chat", "gaming", "parallel", "nullcloud"):
    path = os.path.join(folder, "meridian-%s-%s.apk" % (app, version))
    if not os.path.isfile(path) or os.path.getsize(path) == 0:
        raise SystemExit("Missing/empty signed APK: " + path)
    cert = verify_v2(path)
    fp = cert.fingerprint(hashes.SHA256()).hex().upper()
    if fp != expected:
        raise SystemExit("Wrong family signing certificate on " + app)
    seen.add(fp)
if len(seen) != 1:
    raise SystemExit("The five APKs do not share one signing certificate")
print("All five APK signatures and the pinned family certificate verified before installation.")
PYVERIFY

# Preflight the complete signed set before installing the first app.
for app in core chat gaming parallel nullcloud; do
  f="$DEST/meridian-$app-$VNAME.apk"
  [ -s "$f" ] || { echo "Missing or empty signed APK: $f. No apps installed." >&2; exit 1; }
done
if command -v adb >/dev/null 2>&1 && [ "$(adb get-state 2>/dev/null || true)" = "device" ]; then
  for app in core chat gaming parallel nullcloud; do
    f="$DEST/meridian-$app-$VNAME.apk"
    echo "Installing $app..."
    adb install -r "$f" || { echo "Install failed for $app; stopping. Remaining apps were not attempted." >&2; exit 1; }
    echo "  installed"
  done
else
  command -v termux-open >/dev/null 2>&1 || { echo "termux-open is missing. Install termux-tools; no apps installed." >&2; exit 1; }
  echo "Android's installer opens for each app. Confirm installation, then return and press Enter."
  for app in core chat gaming parallel nullcloud; do
    f="$DEST/meridian-$app-$VNAME.apk"
    termux-open "$f"
    printf "%s: press Enter when it is installed " "$app"; read -r _
  done
fi
echo "Done. Meridian $VNAME is installed."
