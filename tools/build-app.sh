#!/bin/sh
# Builds one of the four standalone apps (unsigned): apps/<app>/android + its web files + its build-time Java.
#   sh tools/build-app.sh chat|gaming|parallel|nullcloud [out-dir]
# Used by .github/workflows/build.yml. Needs: java, javac, zip, and
#   APKTOOL     apktool.jar (2.10.0)
#   AAPT2       aapt2 for the resources (optional: apktool's own is used when empty)
#   ANDROID_JAR platforms/android-35/android.jar
#   D8          build-tools d8
# Signing is separate: tools/sign-all.sh in Termux, with the family key (never on GitHub).
set -e
cd "$(dirname "$0")/.."
APP="$1"; OUT="${2:-out/unsigned}"
VCODE=$(sed -n 's/^versionCode=//p' version.properties); VNAME=$(sed -n 's/^versionName=//p' version.properties)
[ -n "$VCODE" ] && [ -n "$VNAME" ] || { echo "version.properties needs versionCode and versionName" >&2; exit 1; }
case "$APP" in
  chat)      WEB=www;           CORE=1 ;;
  gaming)    WEB=www_gaming;    CORE=1 ;;
  parallel)  WEB=www_parallel;  CORE=1 ;;
  nullcloud) WEB=www_nullcloud; CORE=0 ;;
  *) echo "usage: sh tools/build-app.sh chat|gaming|parallel|nullcloud [out-dir]" >&2; exit 2 ;;
esac
: "${APKTOOL:?set APKTOOL to apktool.jar}"
W="work/$APP"
rm -rf "$W" "$W.apk"; mkdir -p work "$OUT"
cp -r "apps/$APP/android" "$W"
python3 tools/assemble.py > /dev/null   # out/assets from apps/*/web and shared/web
mkdir -p "$W/assets"; cp -r "out/assets/$WEB" "$W/assets/www"
sed -i "s/^  versionCode: .*/  versionCode: $VCODE/; s/^  versionName: .*/  versionName: $VNAME/" "$W/apktool.yml"
if [ -n "$AAPT2" ]; then java -jar "$APKTOOL" b "$W" -o "$W.apk" -a "$AAPT2"; else java -jar "$APKTOOL" b "$W" -o "$W.apk"; fi

# Build-time Java, attached in MainActivity.onCreate: MeridianImport (all four), MeridianAsync (CoreAsync: Chat, Gaming,
# Parallel), Gaming's GameScan
: "${ANDROID_JAR:?set ANDROID_JAR}"; : "${D8:?set D8}"
if true; then
  mkdir -p "$W/cls" "$W/dex"
  SRCS=$(find shared/java/port -name '*.java'; [ "$CORE" = 1 ] && find shared/java/coreasync -name '*.java'; [ -d "apps/$APP/build-java" ] && find "apps/$APP/build-java" -name '*.java'; true)
  javac -nowarn --release 8 -cp "$ANDROID_JAR" -d "$W/cls" $SRCS
  "$D8" --release --min-api 26 --lib "$ANDROID_JAR" --output "$W/dex" $(find "$W/cls" -name '*.class')
  N=$(unzip -l "$W.apk" | grep -cE ' classes[0-9]*\.dex$')
  mv "$W/dex/classes.dex" "$W/dex/classes$((N + 1)).dex"
  (cd "$W/dex" && zip -q "../../$APP.apk" "classes$((N + 1)).dex")
fi
cp "$W.apk" "$OUT/meridian-$APP-$VNAME-unsigned.apk"
echo "built $OUT/meridian-$APP-$VNAME-unsigned.apk"
