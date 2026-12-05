#!/data/data/com.termux/files/usr/bin/bash
M=${M:-~/models/Qwen3.5-4B-Q8_0.gguf}
C=~/llama.cpp-src/build-cpu/bin/llama-bench
S=$(command -v llama-bench)
run() {
  [ -x "$2" ] || { echo "$1: skipped (no binary)"; return; }
  sleep 15
  r=$(timeout 60 taskset -c 6-9 $2 -m $M -t 4 -ngl $3 -fa $4 -p 128 -n 32 -r 1 2>/dev/null | grep -E "pp128|tg32" | awk -F'|' '{printf "%s ", $(NF-1)}')
  echo "$1: pp128 / tg32 = ${r:-failed}"
}
run "cpu-custom"     "$C" 0 0
run "gpu-stock fa0"  "$S" 40 0
run "gpu-stock fa1"  "$S" 40 1
run "gpu-custom fa0" "$C" 40 0
