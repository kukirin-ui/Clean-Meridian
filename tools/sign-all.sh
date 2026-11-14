#!/bin/sh
# Termux: signs the five unsigned APKs from the GitHub Actions artifact with the family key and copies them to Download.
#   sh tools/sign-all.sh                  finds the artifact by itself (see below)
#   sh tools/sign-all.sh FOLDER|FILE.zip  the folder with the unsigned APKs, or the artifact .zip as downloaded
#   sh tools/sign-all.sh --gh [RUN]       downloads the "meridian-unsigned" artifact of build RUN (or the newest one) with the GitHub CLI first
# Without an argument it looks, in this order, for: ./meridian-unsigned (what "gh run download -n meridian-unsigned" makes),
#   ~/meridian-unsigned, ~/storage/downloads/meridian-unsigned, then the newest meridian-unsigned*.zip in ./, ~ or Download.
# Key: ~/meridian-keys/meridian-family-243.p12 (alias family), or MF_KEY=…  Password: asked, or MF_KEY_PASS=…
# The key and its password stay on the phone; nothing here is sent anywhere.
# Once: pkg install python python-cryptography unzip   (tools/apksign.py aligns and signs, APK Signature Scheme v2)
set -e
HERE=$(pwd)
ROOT=$(cd "$(dirname "$0")/.." && pwd)
KEY="${MF_KEY:-$HOME/meridian-keys/meridian-family-243.p12}"
VCODE=$(sed -n 's/^versionCode=//p' "$ROOT/version.properties"); VNAME=$(sed -n 's/^versionName=//p' "$ROOT/version.properties")
[ -n "$VCODE" ] && [ -n "$VNAME" ] || { echo "version.properties needs versionCode and versionName" >&2; exit 1; }
DEST="${MF_DEST:-$HOME/storage/downloads/Meridian-$VNAME}"
TMP=""
cleanup() { [ -n "$TMP" ] && rm -rf "$TMP"; }
trap cleanup EXIT
abs() { case "$1" in /*) echo "$1" ;; *) echo "$HERE/$1" ;; esac; }
# unzips $1 into $2 and prints the folder that holds the APKs (the artifact may keep them in a subfolder)
unzip_into() { unzip -q -o "$1" -d "$2"; f=$(find "$2" -name "*.apk" | head -n 1); if [ -n "$f" ]; then dirname "$f"; else echo "$2"; fi; }
has_apks() { ls "$1"/*.apk >/dev/null 2>&1; }

IN=""
if [ "$1" = "--gh" ]; then
  command -v gh >/dev/null 2>&1 || { echo "The GitHub CLI is missing: pkg install gh, then gh auth login" >&2; exit 1; }
  TMP=$(mktemp -d)
  # "--gh RUN" takes that build's artifact; plain "--gh" takes the newest one, which right after a push can be the previous commit's
  (cd "$ROOT" && gh run download ${2:+"$2"} --name meridian-unsigned --dir "$TMP") || { echo "gh could not download the meridian-unsigned artifact (is the newest build finished?)" >&2; exit 1; }
  IN="$TMP"
elif [ -n "$1" ]; then
  P=$(abs "$1")
  if [ -d "$P" ]; then IN="$P"
  elif [ -f "$P" ] && [ "${P%.zip}" != "$P" ]; then TMP=$(mktemp -d); IN=$(unzip_into "$P" "$TMP")
  else echo "Not a folder or a .zip: $1" >&2; exit 1; fi
else
  for d in "$HERE/meridian-unsigned" "$HOME/meridian-unsigned" "$HOME/storage/downloads/meridian-unsigned"; do
    if [ -d "$d" ] && has_apks "$d"; then IN="$d"; break; fi
  done
  if [ -z "$IN" ]; then
    Z=$(ls -t "$HERE"/meridian-unsigned*.zip "$HOME"/meridian-unsigned*.zip "$HOME"/storage/downloads/meridian-unsigned*.zip 2>/dev/null | head -n 1)
    if [ -n "$Z" ]; then TMP=$(mktemp -d); IN=$(unzip_into "$Z" "$TMP"); fi
  fi
  [ -n "$IN" ] || { echo "No unsigned APKs found. Give the folder or the .zip: sh tools/sign-all.sh PATH   (or use --gh)" >&2; exit 1; }
fi
has_apks "$IN" || { echo "No .apk files in $IN" >&2; exit 1; }
echo "Unsigned APKs from: $IN"
[ -f "$KEY" ] || { echo "Key not found: $KEY" >&2; exit 1; }
if [ -z "$MF_KEY_PASS" ]; then printf "Key password: "; stty -echo 2>/dev/null; read -r MF_KEY_PASS; stty echo 2>/dev/null; echo; fi
mkdir -p "$DEST"
n=0
for app in core chat gaming parallel nullcloud; do
  f=$(ls "$IN"/*"$app"*.apk 2>/dev/null | head -n 1)
  [ -n "$f" ] || { echo "missing: $app in $IN" >&2; continue; }
  KS_PASS="$MF_KEY_PASS" python3 "$ROOT/tools/apksign.py" "$f" - "$DEST/meridian-$app-$VNAME.apk" "$VCODE" "$VNAME" "$KEY"
  n=$((n + 1))
done
echo "$n of 5 signed into $DEST. Install Core first, then the others."
