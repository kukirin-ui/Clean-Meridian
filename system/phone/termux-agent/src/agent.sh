#!/data/data/com.termux/files/usr/bin/bash
# Meridian Termux agent (system/phone/termux-agent): the one long-running Termux process that will carry out Core's
# decisions. This is the skeleton only: it starts, stays up as one process, beats, and answers its own four built-in
# commands. No function is registered yet; every other command is answered "unknown" and nothing runs.
#
#   bash agent.sh start        start it in the background (one agent at a time)
#   bash agent.sh stop         stop it
#   bash agent.sh status       running or not, its pid, the last heartbeat
#   bash agent.sh send ping    send one command and print the answer (ping, version, status, stop)
#   bash agent.sh run          run in the foreground (what start runs)
#
# Where: $MERIDIAN_AGENT_DIR, else <pool>/svc/agent (pool = $MERIDIAN_POOL or ~/.meridian-x).
#   inbox/<id>.cmd   one command per file          outbox/<id>.out   its answer
#   heartbeat        the time of the last beat      pid / log         the running agent and what it did
# It waits on a FIFO with bash's own read, so it starts no child process per second (Android counts them).
set -u
VERSION=0.1
POOL="${MERIDIAN_POOL:-$HOME/.meridian-x}"
D="${MERIDIAN_AGENT_DIR:-$POOL/svc/agent}"
IN="$D/inbox"; OUT="$D/outbox"; FIFO="$D/wake"; PIDF="$D/pid"; HB="$D/heartbeat"; LOG="$D/log"

alive() { [ -s "$PIDF" ] && kill -0 "$(cat "$PIDF")" 2>/dev/null; }
now() { printf '%(%s)T' -1; }
log() { printf '%(%Y-%m-%d %H:%M:%S)T %s\n' -1 "$*" >> "$LOG"; }

answer() {   # a command line -> its answer; only the built-ins exist
  case "$1" in
    ping) echo "pong" ;;
    version) echo "meridian-agent $VERSION" ;;
    status) echo "pid $$, up $(( $(now) - START ))s, commands: ping version status stop, functions registered: 0" ;;
    stop) echo "stopping"; STOP=1 ;;
    "") echo "empty command" ;;
    *) echo "unknown: no functions are registered yet" ;;
  esac
}

run() {
  mkdir -p "$IN" "$OUT"; chmod 700 "$D" 2>/dev/null
  if alive && [ "$(cat "$PIDF")" != "$$" ]; then echo "already running: pid $(cat "$PIDF")"; return 1; fi
  [ -p "$FIFO" ] || { rm -f "$FIFO"; mkfifo "$FIFO"; }
  echo $$ > "$PIDF"; START=$(now); STOP=0
  log "start pid $$ version $VERSION"
  exec 3<> "$FIFO"
  while [ "$STOP" = 0 ]; do
    now > "$HB"
    for f in "$IN"/*.cmd; do
      [ -f "$f" ] || continue
      id=$(basename "$f" .cmd); IFS= read -r line < "$f" || line=""
      rm -f "$f"
      answer "$line" > "$OUT/$id.out.tmp" && mv "$OUT/$id.out.tmp" "$OUT/$id.out"
      log "cmd $id: $line"
      [ "$STOP" = 1 ] && break
    done
    read -r -t 1 -u 3 _ || true
  done
  log "stop pid $$"; rm -f "$PIDF"
}

send() {
  local id="c$(now)$$$RANDOM" i
  mkdir -p "$IN" "$OUT"
  printf '%s\n' "$*" > "$IN/$id.cmd.tmp" && mv "$IN/$id.cmd.tmp" "$IN/$id.cmd"
  [ -p "$FIFO" ] && { printf 'x\n' > "$FIFO" & }
  for i in $(seq 1 50); do
    [ -f "$OUT/$id.out" ] && { cat "$OUT/$id.out"; rm -f "$OUT/$id.out"; return 0; }
    alive || { echo "the agent is not running"; rm -f "$IN/$id.cmd"; return 1; }
    sleep 0.1
  done
  echo "no answer in 5 s"; return 1
}

case "${1:-status}" in
  run) run ;;
  start)
    if alive; then echo "already running: pid $(cat "$PIDF")"; exit 0; fi
    mkdir -p "$D"; setsid nohup bash "$0" run > /dev/null 2>&1 < /dev/null &
    for i in $(seq 1 30); do alive && break; sleep 0.1; done
    alive && echo "OK started: pid $(cat "$PIDF")" || { echo "FAIL did not start: $LOG"; exit 1; } ;;
  stop)
    alive || { echo "not running"; exit 0; }
    p=$(cat "$PIDF"); send stop > /dev/null
    for i in $(seq 1 30); do kill -0 "$p" 2>/dev/null || break; sleep 0.1; done
    kill -0 "$p" 2>/dev/null && kill "$p"; rm -f "$PIDF"; echo "OK stopped" ;;
  status)
    if alive; then echo "running: pid $(cat "$PIDF"), last beat $(( $(now) - $(cat "$HB" 2>/dev/null || now) ))s ago"; else echo "not running"; fi ;;
  send) shift; send "$*" ;;
  *) sed -n '6,11p' "$0"; exit 2 ;;
esac
