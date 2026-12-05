#!/data/data/com.termux/files/usr/bin/bash
# Stops only the llama-server process whose parsed command line names port 8085.
set -u
PORT=8085
found=0
for p in $(pgrep -x llama-server 2>/dev/null || true); do
  cmd="$(tr '\0' ' ' < "/proc/$p/cmdline" 2>/dev/null || true)"
  if printf '%s\n' "$cmd" | grep -Eq "(^|[[:space:]])(--port[= ]+)${PORT}([[:space:]]|$)"; then
    kill -TERM "$p" 2>/dev/null && found=1
  fi
done
if [ "$found" = 1 ]; then echo "STOPPING port=$PORT"; else echo "NOT_RUNNING port=$PORT"; fi
