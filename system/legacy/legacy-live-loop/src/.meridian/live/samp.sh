Y=${MSYS:-/sys}; P=${MPROC:-/proc}
echo "M|$(cat $Y/devices/system/cpu/cpu[0-9]*/cpufreq/cpuinfo_max_freq 2>/dev/null | tr "\n" ,)"
while [ ! -f end ]; do
  C=$(cat $Y/devices/system/cpu/cpu[0-9]*/cpufreq/scaling_cur_freq 2>/dev/null | tr "\n" ,)
  G=$(cat $Y/kernel/gpu/gpu_clock 2>/dev/null || { cat $Y/class/kgsl/kgsl-3d0/gpuclk 2>/dev/null || cat $Y/class/devfreq/*gpu*/cur_freq $Y/class/devfreq/*mali*/cur_freq 2>/dev/null; } | head -n 1)
  B=$(cat $Y/kernel/gpu/gpu_busy 2>/dev/null || cat $Y/class/kgsl/kgsl-3d0/gpu_busy_percentage 2>/dev/null)
  T=0; for z in $Y/class/thermal/thermal_zone*; do case "$(cat $z/type 2>/dev/null)" in *cpu*|*CPU*|*soc*|*SOC*|*big*|*mid*|*little*|*tsens*) v=$(cat $z/temp 2>/dev/null); [ -n "$v" ] && [ "$v" -gt "$T" ] 2>/dev/null && T=$v;; esac; done
  echo "S|$(date +%s)|$C|$(echo $G | tr -dc 0-9)|$(echo $B | tr -dc 0-9)|$T|$(grep -m1 MemAvailable $P/meminfo | tr -dc 0-9)|$(grep -m1 MemTotal $P/meminfo | tr -dc 0-9)"
  sleep 2
done