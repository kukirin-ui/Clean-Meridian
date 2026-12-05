EVERY="${1:-2}"
command -v adb >/dev/null 2>&1 || { echo "adb missing: pkg install -y android-tools"; exit 1; }
adb start-server >/dev/null 2>&1
if ! adb get-state >/dev/null 2>&1; then
  echo "adb is not connected. Wireless debugging: adb pair 127.0.0.1:PAIRPORT CODE, then adb connect 127.0.0.1:PORT"
  exit 1
fi
mkdir -p ~/watch-logs
LOG=~/watch-logs/watch-$(date +%Y%m%d-%H%M%S).txt
echo "Logging to $LOG"
adb shell "EVERY=$EVERY sh -s" <<'DEVICE' | tee "$LOG"
cpuz=""; gpuz=""; skinz=""
for z in /sys/class/thermal/thermal_zone*; do
  t=$(cat $z/type 2>/dev/null) || continue
  case "$t" in
    *[Bb][Ii][Gg]*|*[Mm][Ii][Dd]*|*[Ll][Ii][Tt][Tt][Ll][Ee]*|*[Cc][Pp][Uu]*|*[Cc][Ll][Uu][Ss][Tt]*) cpuz="$cpuz $z/temp";;
    *[Gg]3[Dd]*|*[Gg][Pp][Uu]*) gpuz="$gpuz $z/temp";;
    *[Ss][Kk][Ii][Nn]*|*[Aa][Pp]_*|*[Qq][Uu][Ii][Ee][Tt]*) skinz="$skinz $z/temp";;
  esac
done
mx() { m=0; for f in "$@"; do v=$(cat $f 2>/dev/null); case "$v" in ''|*[!0-9-]*) continue;; esac; [ "$v" -gt "$m" ] && m=$v; done; [ "$m" -gt 1000 ] && m=$((m/1000)); echo $m; }
khz() { v=$(cat "$1" 2>/dev/null); case "$v" in ''|*[!0-9]*) echo "?";; *) [ "$v" -gt 100000 ] && echo $((v/1000)) || echo $v;; esac; }
gpu() { v=$(cat "$1" 2>/dev/null); case "$v" in ''|*[!0-9]*) echo "?";; *) if [ "$v" -gt 100000000 ]; then echo $((v/1000000)); elif [ "$v" -gt 100000 ]; then echo $((v/1000)); else echo $v; fi;; esac; }
B=/sys/class/power_supply/battery
G=/sys/kernel/gpu
n=0
while true; do
  [ $((n % 15)) -eq 0 ] && echo "time     | CPU clusters now/limit MHz | GPU now/limit | temps cpu gpu bat skin | battery | thermal"
  c=""
  for p in /sys/devices/system/cpu/cpufreq/policy*; do c="$c $(khz $p/scaling_cur_freq)/$(khz $p/scaling_max_freq)"; done
  g="$(gpu $G/gpu_clock)/$(gpu $G/gpu_max_clock)"
  tc=$(mx $cpuz); tg=$(mx $gpuz); ts=$(mx $skinz)
  tb=$(cat $B/temp 2>/dev/null); [ -n "$tb" ] && tb=$((tb/10)) || tb="?"
  lv=$(cat $B/capacity 2>/dev/null)
  ma=$(cat $B/current_now 2>/dev/null); case "$ma" in ''|*[!0-9-]*) ma="?";; *) [ "${ma#-}" -gt 20000 ] && ma=$((ma/1000));; esac
  th=$(dumpsys thermalservice 2>/dev/null | grep -m1 -i "Thermal Status" | grep -o '[0-9]*$')
  w=""; [ "$tc" -ge 90 ] 2>/dev/null && w="$w CPU>90"; [ "$tg" -ge 80 ] 2>/dev/null && w="$w GPU>80"; [ "$tb" -ge 60 ] 2>/dev/null && w="$w BAT>60"
  printf "%s |%s | %s | %s %s %s %s | %s%% %smA | %s%s\n" "$(date +%H:%M:%S)" "$c" "$g" "$tc" "$tg" "$tb" "$ts" "${lv:-?}" "$ma" "${th:-?}" "${w:+  !!$w}"
  n=$((n+1)); sleep "$EVERY"
done
DEVICE
