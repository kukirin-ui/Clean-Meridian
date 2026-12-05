# Meridian live monitor: CPU/GPU clocks, GPU load, RAM, chip/battery/skin temps, battery power. CTRL+C stops it.
# Usage: sh ~/mon.sh [seconds]   (log saved to ~/mon-<time>.log)
# Temps come from the live "Current temperatures from HAL" list. AP = the chip (CPU and GPU share it).
# GPU temperature comes from /sys/kernel/gpu/gpu_tmu.
E=${1:-2}; L=~/mon-$(date +%H%M%S).log
adb -s 127.0.0.1:5555 shell "E=$E; $(cat <<'DEV'
G=/sys/kernel/gpu; n=0
mhz(){ v=$(cat "$1" 2>/dev/null); case "$v" in ''|*[!0-9]*) echo "?";; *) if [ "$v" -gt 100000000 ]; then echo $((v/1000000)); elif [ "$v" -gt 100000 ]; then echo $((v/1000)); else echo $v; fi;; esac; }
while true; do
  c=""; for p in /sys/devices/system/cpu/cpufreq/policy*; do c="$c $(mhz $p/scaling_cur_freq)"; done
  b=$(cat $G/gpu_busy 2>/dev/null | grep -o '^[0-9]*'); g="$(mhz $G/gpu_clock)/$(mhz $G/gpu_max_clock) ${b:-?}%"
  t=$(awk '/MemTotal/{t=$2}/MemAvailable/{a=$2}END{printf "%d/%d",(t-a)/1024,t/1024}' /proc/meminfo)
  ts=$(dumpsys thermalservice 2>/dev/null)
  th=$(echo "$ts" | grep -m1 -i "Thermal Status" | grep -o '[0-9]*$')
  tp=$(echo "$ts" | awk '/Current temperatures from HAL/{f=1;next} f&&!/Temperature\{/{f=0} f' | awk -F'mValue=|, mType=|, mName=|, mStatus' '{n[$4]=int($2+0.5)} END{printf "%s %s %s", (("AP" in n)?n["AP"]:"?"), (("BAT" in n)?n["BAT"]:"?"), (("SKIN" in n)?n["SKIN"]:"?")}')
  tg=$(cat $G/gpu_tmu 2>/dev/null | grep -o '[0-9][0-9.]*' | head -1); case "$tg" in ''|.*) tg="?";; *) tg=${tg%%.*}; [ "$tg" -gt 1000 ] 2>/dev/null && tg=$((tg/1000));; esac
  set -f; set -- $tp; set +f
  bd=$(dumpsys battery 2>/dev/null)
  lv=$(echo "$bd" | grep -m1 " level:" | grep -o '[0-9]*$')
  ma=$(echo "$bd" | grep -m1 -i "current now:" | grep -o '[-0-9]*$'); case "$ma" in ''|-) ma="?";; *) [ "${ma#-}" -gt 20000 ] && ma=$((ma/1000));; esac
  mv=$(echo "$bd" | grep -m1 "^ *voltage:" | grep -o '[0-9]*$')
  w="?"; [ "$ma" != "?" ] && [ -n "$mv" ] && w=$(awk -v a="$ma" -v v="$mv" 'BEGIN{x=a*v/1000000; if(x<0)x=-x; printf "%.1f", x}')
  a=""; [ "$1" -ge 80 ] 2>/dev/null && a="$a CHIP>80"; [ "$tg" -ge 80 ] 2>/dev/null && a="$a GPU>80"; [ "$2" -ge 45 ] 2>/dev/null && a="$a BAT>45"; [ "${th:-0}" -ge 2 ] 2>/dev/null && a="$a THROTTLING"
  echo "$(date +%H:%M:%S) CPU MHz$c | GPU $g MHz | RAM $t MB"
  echo "   TEMP C: chip $1  gpu $tg  bat $2  skin $3 | BAT ${lv:-?}% ${ma}mA ${w}W | thr ${th:-?}${a:+  !!$a}"
  n=$((n+1)); sleep $E
done
DEV
)" | tee "$L"
