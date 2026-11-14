#!/bin/sh
# Termux: one command for a whole update. Waits for the build of the current commit on GitHub, downloads it, signs the five apps
# with the family key and installs them.
#   sh tools/update.sh
# Needs the GitHub CLI (pkg install gh, then gh auth login once). The key password is asked and never stored.
# Install: with adb connected to this phone (wireless debugging) the apps install with no prompts;
# otherwise Android's installer opens for each app and you tap Install.
set -e
cd "$(dirname "$0")/.."
command -v gh >/dev/null 2>&1 || { echo "The GitHub CLI is missing: pkg install gh, then gh auth login" >&2; exit 1; }
VNAME=$(sed -n 's/^versionName=//p' version.properties)
DEST="${MF_DEST:-$HOME/storage/downloads/Meridian-$VNAME}"

# The build that belongs to THIS commit. Right after a push GitHub needs a few seconds to register the new build, and the
# newest one in the list is still the previous commit's: taking that one installs the old apps again.
SHA=$(git rev-parse HEAD)
[ "$(git rev-parse origin/main 2>/dev/null)" = "$SHA" ] || echo "Note: this commit is not pushed yet (git push), so GitHub has no build for it."
echo "Looking for the build of commit $(git rev-parse --short HEAD)..."
RUN=""; i=0
while [ -z "$RUN" ] && [ $i -lt 40 ]; do
  RUN=$(gh run list --workflow build --branch main --limit 10 --json databaseId,headSha --jq ".[] | select(.headSha == \"$SHA\") | .databaseId" 2>/dev/null | head -n 1)
  [ -n "$RUN" ] || { i=$((i+1)); sleep 3; }
done
[ -n "$RUN" ] || { echo "GitHub has no build for commit $(git rev-parse --short HEAD) after two minutes. Is it pushed? Nothing was installed." >&2; exit 1; }
echo "Build $RUN. Waiting until it is finished (about 8 minutes)..."
gh run watch "$RUN" --exit-status > /dev/null || { echo "The build failed. Open the Actions tab to see why; nothing was installed." >&2; exit 1; }

sh tools/sign-all.sh --gh "$RUN"

if command -v adb >/dev/null 2>&1 && [ "$(adb get-state 2>/dev/null)" = "device" ]; then
  for app in core chat gaming parallel nullcloud; do
    f="$DEST/meridian-$app-$VNAME.apk"
    [ -f "$f" ] || { echo "missing: $f" >&2; continue; }
    echo "Installing $app..."
    adb install -r "$f" > /dev/null && echo "  installed" || echo "  failed: install $f by hand"
  done
else
  echo "adb is not connected, so Android's installer opens for each app. Tap Install, come back here, press Enter."
  for app in core chat gaming parallel nullcloud; do
    f="$DEST/meridian-$app-$VNAME.apk"
    [ -f "$f" ] || { echo "missing: $f" >&2; continue; }
    termux-open "$f"
    printf "%s: press Enter when it is installed " "$app"; read -r _
  done
fi
echo "Done. Meridian $VNAME is installed."
