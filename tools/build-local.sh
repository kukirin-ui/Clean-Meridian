#!/bin/sh
# Termux, no GitHub: builds the apps on this phone, signs them with the family key and installs them.
#   sh tools/build-local.sh                         chat gaming parallel nullcloud (+ core when Gradle can build it here)
#   sh tools/build-local.sh nullcloud chat          only these
#   MF_NO_INSTALL=1 sh tools/build-local.sh ...     build and sign only
# Once (Termux):
#   pkg install openjdk-17 aapt aapt2 d8 git python python-cryptography zip unzip curl
#   termux-setup-storage
# Tools it looks for (or set the variable):
#   APKTOOL      ~/meridian-tools/apktool_2.10.0.jar (downloaded here once if missing)
#   AAPT2        aapt2 on PATH
#   D8           d8 on PATH
#   ANDROID_JAR  $PREFIX/share/aapt/android.jar, ~/meridian-tools/android.jar or ~/android-sdk/platforms/android-35/android.jar
# Core is a Gradle project with C++ (NDK): it builds only where Gradle, the Android SDK and the NDK are set up
# (ANDROID_HOME). Elsewhere it is left out and said so; the other apps still build, sign and install.
# The key and its password stay on the phone, as with tools/sign-all.sh.
set -eu
ROOT=$(cd "$(dirname "$0")/.." && pwd)
cd "$ROOT"
VCODE=$(sed -n 's/^versionCode=//p' version.properties); VNAME=$(sed -n 's/^versionName=//p' version.properties)
KEY="${MF_KEY:-$HOME/meridian-keys/meridian-family-243.p12}"
DEST="${MF_DEST:-$HOME/storage/downloads/Meridian-$VNAME}"
TOOLS="$HOME/meridian-tools"
OUT="$ROOT/out/unsigned"
APPS="${*:-core chat gaming parallel nullcloud}"
need() { echo "Missing: $1" >&2; echo "  $2" >&2; exit 1; }

# ---------------------------------------------------------------- tools
command -v java >/dev/null 2>&1 || need java "pkg install openjdk-17"
command -v javac >/dev/null 2>&1 || need javac "pkg install openjdk-17"
command -v zip >/dev/null 2>&1 || need zip "pkg install zip"
command -v python3 >/dev/null 2>&1 || need python3 "pkg install python python-cryptography"
mkdir -p "$TOOLS"
if [ -z "${APKTOOL:-}" ]; then
  APKTOOL="$TOOLS/apktool_2.10.0.jar"
  if [ ! -s "$APKTOOL" ]; then
    echo "Downloading apktool 2.10.0 once..."
    curl -fL --retry 5 -o "$APKTOOL.part" "https://github.com/iBotPeaches/Apktool/releases/download/v2.10.0/apktool_2.10.0.jar" && mv "$APKTOOL.part" "$APKTOOL" \
      || need apktool "download apktool_2.10.0.jar by hand into $TOOLS"
  fi
fi
AAPT2="${AAPT2:-$(command -v aapt2 || true)}"; [ -n "$AAPT2" ] || need aapt2 "pkg install aapt2"
D8="${D8:-$(command -v d8 || true)}"; [ -n "$D8" ] || need d8 "pkg install d8"
if [ -z "${ANDROID_JAR:-}" ]; then
  for j in "${PREFIX:-/data/data/com.termux/files/usr}/share/aapt/android.jar" "$TOOLS/android.jar" "$HOME/android-sdk/platforms/android-35/android.jar"; do
    [ -s "$j" ] && { ANDROID_JAR="$j"; break; }
  done
fi
[ -n "${ANDROID_JAR:-}" ] || need android.jar "pkg install aapt (it brings \$PREFIX/share/aapt/android.jar), or put android.jar (API 35) in $TOOLS"
export APKTOOL AAPT2 D8 ANDROID_JAR
python3 tools/pins.py check >/dev/null || { echo "Pins of shared web code are not in git (python3 tools/pins.py check). Nothing built." >&2; exit 1; }

# ---------------------------------------------------------------- build
rm -rf "$OUT"; mkdir -p "$OUT"
BUILT=""; SKIPPED=""
for app in $APPS; do
  case "$app" in
    chat|gaming|parallel|nullcloud)
      echo "== $app"
      sh tools/build-app.sh "$app" "$OUT"
      BUILT="$BUILT $app" ;;
    core)
      if [ -n "${ANDROID_HOME:-}" ] && [ -d "${ANDROID_HOME}/ndk" ]; then
        echo "== core (Gradle)"
        python3 tools/assemble.py > /dev/null
        rm -rf apps/core/android/core/src/main/assets/hub
        cp -r out/assets/hub apps/core/android/core/src/main/assets/hub
        (cd apps/core/android && chmod +x gradlew && ./gradlew --no-daemon :core:assembleRelease)
        cp apps/core/android/core/build/outputs/apk/release/*.apk "$OUT/meridian-core-$VNAME-unsigned.apk"
        BUILT="$BUILT core"
      else
        SKIPPED="$SKIPPED core"
        echo "== core: left out (Gradle with the Android SDK and NDK is not set up here: ANDROID_HOME/ndk)."
      fi ;;
    *) echo "Unknown app: $app (core, chat, gaming, parallel, nullcloud)" >&2; exit 2 ;;
  esac
done
[ -n "$BUILT" ] || { echo "Nothing was built." >&2; exit 1; }

# ---------------------------------------------------------------- sign (fail closed: all built apps or none)
[ -f "$KEY" ] || { echo "Key not found: $KEY. Unsigned APKs are in $OUT." >&2; exit 1; }
if [ -z "${MF_KEY_PASS:-}" ]; then printf "Key password: "; stty -echo 2>/dev/null || true; read -r MF_KEY_PASS; stty echo 2>/dev/null || true; echo; fi
mkdir -p "$DEST"; STAGE=$(mktemp -d "$DEST/.signing.XXXXXX"); trap 'rm -rf "$STAGE"' EXIT
for app in $BUILT; do
  KS_PASS="$MF_KEY_PASS" python3 tools/apksign.py "$OUT/meridian-$app-$VNAME-unsigned.apk" - "$STAGE/meridian-$app-$VNAME.apk" "$VCODE" "$VNAME" "$KEY"
done
python3 - "$ROOT/tools" "$STAGE" "$VNAME" "$ROOT/tools/family-cert.sha256" $BUILT <<'PYVERIFY'
import os, sys
sys.path.insert(0, sys.argv[1])
from apksign import verify_v2
from cryptography.hazmat.primitives import hashes
folder, version, pin, apps = sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5:]
expected = open(pin, encoding="utf-8").read().strip().replace(":", "").upper()
for app in apps:
    cert = verify_v2(os.path.join(folder, "meridian-%s-%s.apk" % (app, version)))
    if cert.fingerprint(hashes.SHA256()).hex().upper() != expected:
        raise SystemExit("Wrong family signing certificate on " + app + ". Nothing installed.")
print("Signed with the family key and verified: " + " ".join(apps))
PYVERIFY
for app in $BUILT; do mv "$STAGE/meridian-$app-$VNAME.apk" "$DEST/meridian-$app-$VNAME.apk"; done
echo "Signed into $DEST:$BUILT"
[ -z "$SKIPPED" ] || echo "Not built here:$SKIPPED (the installed one keeps working; NullCloud still picks a free Chat model by itself)."

# ---------------------------------------------------------------- install (Core first when it was built)
[ "${MF_NO_INSTALL:-}" = 1 ] && exit 0
ORDER=""; for app in core chat gaming parallel nullcloud; do case " $BUILT " in *" $app "*) ORDER="$ORDER $app" ;; esac; done
if command -v adb >/dev/null 2>&1 && [ "$(adb get-state 2>/dev/null || true)" = "device" ]; then
  for app in $ORDER; do echo "Installing $app..."; adb install -r "$DEST/meridian-$app-$VNAME.apk" || { echo "Install failed for $app; stopping." >&2; exit 1; }; done
else
  command -v termux-open >/dev/null 2>&1 || { echo "termux-open is missing (pkg install termux-tools). Install the APKs from $DEST by hand." >&2; exit 1; }
  echo "Android's installer opens for each app. Confirm, then come back and press Enter."
  for app in $ORDER; do termux-open "$DEST/meridian-$app-$VNAME.apk"; printf "%s: press Enter when it is installed " "$app"; read -r _; done
fi
echo "Done: Meridian $VNAME$ORDER"
