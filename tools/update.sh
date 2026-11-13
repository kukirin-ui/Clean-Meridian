#!/bin/sh
# Termux: one command for a whole update. Waits for the newest build on GitHub, downloads it, signs the five apps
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

RUN=$(gh run list --workflow build --branch main --limit 1 --json databaseId --jq '.[0].databaseId')
[ -n "$RUN" ] || { echo "No build found on GitHub. Push first." >&2; exit 1; }
echo "Newest build: $RUN. Waiting until it is finished..."
gh run watch "$RUN" --exit-status > /dev/null || { echo "The build failed. Open the Actions tab to see why; nothing was installed." >&2; exit 1; }

sh tools/sign-all.sh --gh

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
