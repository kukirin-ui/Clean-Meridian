#!/data/data/com.termux/files/usr/bin/bash
# Meridian POST (system/bios/post-runner): the BIOS power-on self test, run by hand in Termux. It reads only; it changes nothing on the phone.
#
#   bash system/bios/post-runner/src/post.sh            the report on screen
#   bash system/bios/post-runner/src/post.sh --json     also writes ~/.meridian/post/post-<time>.json (the future BIOS reads the same fields)
#
# Every line is   OK | WARN | FAIL | INFO   code   what was found
#   OK    works          WARN  works, but limited (the system runs degraded)          FAIL  missing for something required
# Codes: P01 Termux  P02 Meridian apps  P03 storage  P04 memory  P05 llama.cpp  P06 port pods and builds  P07 model servers
#        P08 models  P09 GPU  P10 heat  P11 phantom process killer  P12 processes  P13 tools  P14 Meridian folders
# Nothing here needs root. ADB is used only when this Termux already has a connected device (adb devices).

JSON=0; [ "$1" = "--json" ] && JSON=1
OKS=0; WARNS=0; FAILS=0; J=""
say() {   # level code text
  case "$1" in OK) OKS=$((OKS+1));; WARN) WARNS=$((WARNS+1));; FAIL) FAILS=$((FAILS+1));; esac
  printf '%-4s %s  %s\n' "$1" "$2" "$3"
  t=$(printf '%s' "$3" | sed 's/\\/\\\\/g; s/"/\\"/g')
  J="$J{\"level\":\"$1\",\"code\":\"$2\",\"text\":\"$t\"},"
}
has() { command -v "$1" >/dev/null 2>&1; }
M="$HOME/.meridian"

echo "Meridian POST  $(date '+%Y-%m-%d %H:%M:%S')"
echo "--------------------------------------------------------------"

# P01 Termux
if [ -n "$PREFIX" ] && [ -d "$PREFIX" ]; then say OK P01 "Termux at $PREFIX, Android $(getprop ro.build.version.release 2>/dev/null), $(getprop ro.product.model 2>/dev/null)"
else say FAIL P01 "not running inside Termux"; fi

# P02 Meridian apps (pm can be blocked for an app; then it says so)
PK=$(pm list packages 2>/dev/null | sed 's/^package://' | grep -E '^com\.meridian' | sort)
if [ -n "$PK" ]; then
  for p in com.meridian.core com.meridian.chat com.meridian.parallel com.meridian.shell.gaming com.meridian.nullcloud; do
    echo "$PK" | grep -qx "$p" && say OK P02 "$p installed" || say WARN P02 "$p not installed"
  done
else say INFO P02 "pm is not available to Termux here; the apps are checked by Core instead"; fi

# P03 storage
FREE=$(df -k "$HOME" 2>/dev/null | awk 'NR==2 {print int($4/1048576)}')
if [ -n "$FREE" ]; then
  if [ "$FREE" -ge 50 ]; then say OK P03 "$FREE GB free in Termux's private storage (the 50 GB pool fits)"
  elif [ "$FREE" -ge 10 ]; then say WARN P03 "$FREE GB free: less than the planned 50 GB pool"
  else say FAIL P03 "$FREE GB free: models and builds will not fit"; fi
else say WARN P03 "df could not read the free space"; fi

# P04 memory
MT=$(awk '/^MemTotal:/ {print int($2/1024)}' /proc/meminfo); MA=$(awk '/^MemAvailable:/ {print int($2/1024)}' /proc/meminfo)
ST=$(awk '/^SwapTotal:/ {print int($2/1024)}' /proc/meminfo); SF=$(awk '/^SwapFree:/ {print int($2/1024)}' /proc/meminfo)
if [ -n "$MA" ]; then
  L=OK; [ "$MA" -lt 3000 ] && L=WARN; [ "$MA" -lt 1200 ] && L=FAIL
  say $L P04 "RAM ${MA} MB available of ${MT} MB; swap ${SF} MB free of ${ST} MB"
else say WARN P04 "/proc/meminfo not readable"; fi

# P05 llama.cpp (the Termux package or the family build)
lv() { "$1" --version 2>&1 | grep -m1 -iE 'version' | sed 's/^ *//' | cut -c1-60; }   # the first version line, as the build prints it
if has llama-server; then V=$(lv llama-server); say OK P05 "llama-server on PATH: ${V:-version not printed}"
elif [ -x "$M/bin/llama-server" ]; then V=$(lv "$M/bin/llama-server"); say OK P05 "family build in ~/.meridian/bin: ${V:-version not printed}"
else say FAIL P05 "no llama-server (pkg install llama-cpp, or Chat › Tweaks › Build)"; fi

# P06 port pods and their preset builds
for p in 8080 8081 8082 8085; do
  D="$M/ports/$p"
  if [ -x "$D/bin/llama-server" ]; then
    K=$(sed -n 's/.*"key":"\([0-9a-f]*\)".*/\1/p' "$D/build.json" 2>/dev/null); PR=$(sed -n 's/.*"preset":"\([a-z]*\)".*/\1/p' "$D/build.json" 2>/dev/null)
    DR=$(sed -n 's/^# driver //p' "$D/env" 2>/dev/null | head -n1)
    say OK P06 "port $p: own build ${PR:-?} ${K:+(build $K)}, driver ${DR:-system}"
  elif [ -f "$D/ensure.sh" ]; then say INFO P06 "port $p: no own build yet (its next start builds or copies it); runs on the package"
  else say INFO P06 "port $p: no pod yet (Chat writes it at the first start of that port)"; fi
done
for s in "$M"/builds/*/state; do
  [ -f "$s" ] || continue; k=$(basename "$(dirname "$s")"); st=$(head -n1 "$s")
  case "$st" in RUNNING*) say INFO P06 "build $k is building: $(grep '^STEP' "$(dirname "$s")/log" 2>/dev/null | tail -n1)";;
                EXIT\ 0*) say OK P06 "build $k is ready";;
                *) say WARN P06 "build $k failed ($st); its log: $(dirname "$s")/log";; esac
done

# P07 model servers
for p in 8080 8081 8082 8083 8085 8086; do
  r=$(curl -s -m 2 "http://127.0.0.1:$p/health" 2>/dev/null)
  [ "$p" = 8086 ] && case "$r" in *'"index":false'*|*'"count":0'*) say WARN P07 "port 8086 (search index) answers but the index is empty: Core › Search › Repair fills it"; continue;; esac
  case "$r" in *ok*) say OK P07 "port $p answers (health ok)";; *loading*|*503*) say WARN P07 "port $p is loading";;
               "") : ;; *) say WARN P07 "port $p answers but not ok: $(printf '%s' "$r" | head -c 80)";; esac
done
pgrep -x llama-server >/dev/null 2>&1 || say INFO P07 "no llama-server is running now"

# P08 models
N=0; G=0
for f in "$HOME"/models/*.gguf "$M"/models/*.gguf /sdcard/Download/*.gguf; do
  [ -f "$f" ] || continue; N=$((N+1)); G=$((G + $(stat -c %s "$f" 2>/dev/null || echo 0) / 1048576))
done
[ "$N" -gt 0 ] && say OK P08 "$N model files, $((G/1024)) GB (~/models, ~/.meridian/models, Download)" || say WARN P08 "no .gguf in ~/models, ~/.meridian/models or Download"

# P09 GPU
if has vulkaninfo; then
  V=$(vulkaninfo --summary 2>/dev/null | grep -m2 -E 'deviceName|driverName' | sed 's/^ *//' | tr '\n' ' ')
  [ -n "$V" ] && say OK P09 "Vulkan: $V" || say WARN P09 "vulkaninfo found no device (CPU only)"
else say INFO P09 "vulkaninfo not installed (pkg install vulkan-tools); GPU not checked"; fi

# P10 heat (the hottest readable zone)
HT=0; HZ=""
for z in /sys/class/thermal/thermal_zone*; do
  t=$(cat "$z/temp" 2>/dev/null) || continue; [ -n "$t" ] || continue
  [ "$t" -gt 1000 ] 2>/dev/null && t=$((t/1000))
  [ "$t" -gt "$HT" ] 2>/dev/null && { HT=$t; HZ=$(cat "$z/type" 2>/dev/null); }
done
if [ "$HT" -gt 0 ]; then L=OK; [ "$HT" -ge 45 ] && L=WARN; [ "$HT" -ge 55 ] && L=FAIL; say $L P10 "hottest zone ${HT} C (${HZ})"
else say INFO P10 "thermal zones not readable from Termux"; fi

# P11 phantom process killer (Android 12+: 32 child processes for all apps together)
if has adb && adb devices 2>/dev/null | awk 'NR>1 && $2=="device"' | grep -q .; then
  v=$(adb shell settings get global settings_enable_monitor_phantom_procs 2>/dev/null | tr -d '\r')
  case "$v" in false) say OK P11 "phantom process killer is off";;
               *) say WARN P11 "phantom process killer is on (value: ${v:-default}); off: adb shell settings put global settings_enable_monitor_phantom_procs false";; esac
else say INFO P11 "adb has no connected device in this Termux; the killer was not checked"; fi

# P12 processes (Termux's own; the killer counts these)
NP=$(ps -e -o pid= 2>/dev/null | wc -l)
L=OK; [ "$NP" -gt 20 ] && L=WARN; [ "$NP" -gt 30 ] && L=FAIL
say $L P12 "$NP Termux processes now (the killer's limit is 32 for all apps together)"

# P13 tools the system uses
for t in taskset curl termux-wake-lock git cmake; do has "$t" && say OK P13 "$t" || say WARN P13 "$t missing (pkg install $( [ "$t" = taskset ] && echo util-linux || { [ "$t" = termux-wake-lock ] && echo termux-api || echo "$t"; } ))"; done

# P14 Meridian folders
for d in "$M" "$M/ports" "$M/builds" "$HOME/.meridian-x"; do
  [ -d "$d" ] && say OK P14 "$d ($(du -sh "$d" 2>/dev/null | cut -f1))" || say INFO P14 "$d not there yet"
done

echo "--------------------------------------------------------------"
echo "OK $OKS   WARN $WARNS   FAIL $FAILS"
if [ $JSON = 1 ]; then
  mkdir -p "$M/post"; F="$M/post/post-$(date +%Y%m%d-%H%M%S).json"
  printf '{"version":1,"at":%s,"ok":%s,"warn":%s,"fail":%s,"checks":[%s]}\n' "$(date +%s)" $OKS $WARNS $FAILS "${J%,}" > "$F"
  echo "written: $F"
fi
exit 0
