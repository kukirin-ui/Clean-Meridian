#!/bin/sh
# Termux: publishes the five signed apps as a public release on kukirin-ui/meridian-releases.
#   sh tools/update.sh      first: builds, signs and installs; it leaves the signed APKs in Download/Meridian-<version>
#   sh tools/release.sh     then: checks them and publishes them
# What it does, in order, and it stops at the first problem:
#   1. takes exactly five files, Download/Meridian-<version>/meridian-<app>-<version>.apk, and nothing else
#   2. checks every APK's signature (APK Signature Scheme v2) and that all five are signed by the same certificate
#   3. compares that certificate with tools/family-cert.sha256 (the public fingerprint, kept in the repo); the first
#      time, it shows the fingerprint, asks you to confirm it, and writes the file (commit it afterwards)
#   4. copies them under fixed names (meridian-core.apk, ...) and writes SHA256SUMS.txt and the release notes
#   5. shows everything and asks "Publish?" before anything leaves the phone
# The key and its password are not read, not needed and never touched. Only the five APKs and the checksum file are uploaded.
# Needs: gh (logged in), python3 with python-cryptography (the same as sign-all.sh).
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
REPO="kukirin-ui/meridian-releases"
VNAME=$(sed -n 's/^versionName=//p' "$ROOT/version.properties")
[ -n "$VNAME" ] || { echo "version.properties has no versionName" >&2; exit 1; }
TAG="v$VNAME-beta"
SRC="${MF_DEST:-$HOME/storage/downloads/Meridian-$VNAME}"
PIN="$ROOT/tools/family-cert.sha256"
command -v gh >/dev/null 2>&1 || { echo "The GitHub CLI is missing: pkg install gh, then gh auth login" >&2; exit 1; }
python3 -c "import cryptography" 2>/dev/null || { echo "python-cryptography is missing: pkg install python-cryptography" >&2; exit 1; }

gh api "repos/$REPO" >/dev/null 2>&1 || { echo "Cannot see $REPO. Is it created, and is gh logged in (gh auth status)?" >&2; exit 1; }
gh api "repos/$REPO/commits?per_page=1" >/dev/null 2>&1 || { echo "$REPO is empty. A release needs one commit: on GitHub open the repo and add a README, then run this again." >&2; exit 1; }

STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT

# 1. exactly the five APKs, copied one by one under fixed names: nothing else can reach the upload folder
for app in core chat gaming parallel nullcloud; do
  f="$SRC/meridian-$app-$VNAME.apk"
  [ -f "$f" ] || { echo "Missing: $f  (run sh tools/update.sh first)" >&2; exit 1; }
  cp "$f" "$STAGE/meridian-$app.apk"
done

# 2. signatures, and one certificate for all five
FP=$(python3 - "$ROOT/tools" "$STAGE" <<'EOF'
import sys, os
sys.path.insert(0, sys.argv[1])
from apksign import verify_v2
from cryptography.hazmat.primitives import hashes
fps = set()
for app in ["core", "chat", "gaming", "parallel", "nullcloud"]:
    p = os.path.join(sys.argv[2], "meridian-%s.apk" % app)
    try:
        cert = verify_v2(p)
    except Exception as e:
        sys.exit("The signature of meridian-%s.apk does not check out: %s" % (app, e))
    fps.add(cert.fingerprint(hashes.SHA256()).hex(":").upper())
if len(fps) != 1:
    sys.exit("The five apps are not signed by the same certificate. Nothing was published.")
print(fps.pop())
EOF
) || exit 1
echo "All five are signed by one certificate:"
echo "  SHA-256 $FP"

# 3. the public fingerprint, pinned in the repo
if [ -f "$PIN" ]; then
  [ "$(tr -d ' \n' < "$PIN")" = "$(echo "$FP" | tr -d ' \n')" ] || { echo "This is NOT the family certificate in tools/family-cert.sha256. Nothing was published." >&2; exit 1; }
  echo "  matches tools/family-cert.sha256"
else
  echo "tools/family-cert.sha256 does not exist yet. Is this the fingerprint of your family key?"
  printf "Type yes to keep it: "; read -r a
  [ "$a" = "yes" ] || { echo "Nothing was published." >&2; exit 1; }
  echo "$FP" > "$PIN"
  echo "Written tools/family-cert.sha256 (public, commit it: git add tools/family-cert.sha256 && git commit -m 'Family certificate fingerprint' && git push)"
fi

# 4. checksums and notes
( cd "$STAGE" && sha256sum meridian-*.apk > SHA256SUMS.txt )
NOTES="$STAGE/notes.md"
{
  echo "Meridian Family $VNAME, beta. Android 11 or newer."
  echo
  # What's new: the commit subjects since the previous "Version x.y.z" commit (merges and version bumps left out).
  PREV=$(git log --format=%H --grep='^Version [0-9]' -n 2 | sed -n 2p)
  if [ -n "$PREV" ]; then
    NEW=$(git log --no-merges --format='- %s' "$PREV"..HEAD | grep -v '^- Version [0-9]')
    if [ -n "$NEW" ]; then echo "## What's new"; echo; echo "$NEW"; echo; fi
  fi
  echo "## Install"
  echo
  echo "Install **Meridian Core** first: the other four link through it, and each one also works alone."
  echo "Android asks once to allow installing from your browser."
  echo
  echo "All five are signed with the same certificate:"
  echo
  echo '```'
  echo "SHA-256 $FP"
  echo '```'
  echo
  echo "Checksums (also in SHA256SUMS.txt):"
  echo
  echo '```'
  cat "$STAGE/SHA256SUMS.txt"
  echo '```'
  echo
  echo "Found a problem? Use Report a problem in any app's Settings, or open an issue here."
} > "$NOTES"

# 5. show, ask, publish
echo
echo "Release notes:"
echo "----------------------------------------"
cat "$NOTES"
echo "----------------------------------------"
echo "Answer no to stop. You can also edit the notes on GitHub after publishing."
echo
echo "Release $TAG on $REPO, files:"
ls -l "$STAGE"/meridian-*.apk "$STAGE/SHA256SUMS.txt" | awk '{print "  " $5 "  " $NF}' | sed "s#$STAGE/##"
printf "Publish? Type yes: "; read -r a
[ "$a" = "yes" ] || { echo "Nothing was published."; exit 0; }
if gh release view "$TAG" --repo "$REPO" >/dev/null 2>&1; then
  echo "$TAG exists: replacing its files."
  gh release upload "$TAG" "$STAGE"/meridian-*.apk "$STAGE/SHA256SUMS.txt" --repo "$REPO" --clobber
  gh release edit "$TAG" --repo "$REPO" --notes-file "$NOTES" --latest
else
  gh release create "$TAG" "$STAGE"/meridian-*.apk "$STAGE/SHA256SUMS.txt" --repo "$REPO" \
    --title "Meridian $VNAME beta" --notes-file "$NOTES" --latest
fi
echo "Published: https://github.com/$REPO/releases/tag/$TAG"
echo "Stable download links (what the website uses): https://github.com/$REPO/releases/latest/download/meridian-core.apk  (and chat, gaming, parallel, nullcloud)"
