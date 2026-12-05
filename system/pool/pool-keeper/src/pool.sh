#!/data/data/com.termux/files/usr/bin/bash
# Meridian pool keeper (system/pool/pool-keeper): the 75 GB storage pool and its parcels, by hand only.
#
#   bash pool.sh plan                 what it would make, and whether it fits (changes nothing)
#   bash pool.sh folders              make the pool folder and the 8 parcel folders, each with its MAP.md (no reservation)
#   bash pool.sh reserve              also hold the free part of the pool in one preallocated file (fallocate; writes
#                                     nothing to flash, the space is just taken so nothing else can use it)
#   bash pool.sh release              give the reservation back (the parcels and what is in them stay)
#   bash pool.sh status               size of each parcel against its limit, and the reservation
#
# Where: $MERIDIAN_POOL, else ~/.meridian-x (Termux's private storage: no other app can read it, and it is deleted if
# Termux is uninstalled). Nothing here moves any existing file; no app calls this yet.
set -u
POOL="${MERIDIAN_POOL:-$HOME/.meridian-x}"
TOTAL_GB="${MERIDIAN_POOL_GB:-75}"   # the size can be set for a test; 75 GB is the agreed pool
# parcel  limit in GB  what goes there
PARCELS="sys:0.5:manifest, registry, settings, POST records
cpp:8:llama.cpp source and the preset builds
svc:1:world folders, starters, the Termux agent
bridges:0.5:contract schemas and adapters
secure:0.5:encrypted secrets, owner only
models:50:model files and adapters
data:4:knowledge, verified configurations, search index
logs:1:ring logs, oldest dropped first"
RES="$POOL/.reserve"

gb_to_mb() { awk -v g="$1" 'BEGIN { printf "%d", g * 1024 }'; }
used_mb() { du -sm "$1" 2>/dev/null | awk '{print $1+0}'; }
free_mb() { df -m "$1" 2>/dev/null | awk 'NR==2 {print $4+0}'; }
parcel_sum_mb() { echo "$PARCELS" | awk -F: '{ s += $2 } END { printf "%d", s * 1024 }'; }

plan() {
  local base f need
  base="$POOL"; [ -d "$base" ] || base="$HOME"
  f=$(free_mb "$base"); need=$(gb_to_mb $TOTAL_GB)
  echo "pool      $POOL"
  echo "size      ${TOTAL_GB} GB; parcels $(awk -v m="$(parcel_sum_mb)" 'BEGIN {printf "%.1f", m/1024}') GB, the rest stays unassigned"
  echo "$PARCELS" | while IFS=: read -r n g what; do printf '  %-8s %5s GB  %s\n' "$n" "$g" "$what"; done
  echo "free now  $((f/1024)) GB"
  if [ "$f" -lt "$need" ] && [ ! -f "$RES" ]; then echo "FITS      no: ${TOTAL_GB} GB needed"; return 1; fi
  echo "FITS      yes; the phone keeps $(( (f - need) / 1024 )) GB outside the pool"
}

folders() {
  mkdir -p "$POOL" && chmod 700 "$POOL" || { echo "FAIL cannot make $POOL"; return 1; }
  echo "$PARCELS" | while IFS=: read -r n g what; do
    mkdir -p "$POOL/$n"; chmod 700 "$POOL/$n"
    [ -f "$POOL/$n/MAP.md" ] || printf '# Parcel %s\n\n%s\n\n- Limit: %s GB of the %s GB pool\n- Owner of what is inside: see system/pool and system/map.json in the repository\n- Nothing is placed here yet; parts move in one by one, each with its own line below.\n\n## Contents\n\n' "$n" "$what" "$g" "$TOTAL_GB" > "$POOL/$n/MAP.md"
  done
  echo "OK folders: $POOL with $(echo "$PARCELS" | wc -l) parcels (owner only)"
}

reserve() {
  plan > /dev/null || { plan; return 1; }
  folders > /dev/null
  local want used
  used=0
  for d in "$POOL"/*/; do [ -d "$d" ] && used=$((used + $(used_mb "$d"))); done
  want=$(( $(gb_to_mb $TOTAL_GB) - used ))
  [ "$want" -gt 0 ] || { echo "OK nothing to reserve: the parcels already use the pool"; return 0; }
  if fallocate -l "${want}M" "$RES" 2>/dev/null; then echo "OK reserved ${want} MB ($((want/1024)) GB) in $RES"
  else rm -f "$RES"; echo "FAIL fallocate is not supported here; the pool is folders only"; return 1; fi
}

release() { [ -f "$RES" ] && rm -f "$RES" && echo "OK reservation released" || echo "OK there was no reservation"; }

status() {
  [ -d "$POOL" ] || { echo "no pool yet: bash pool.sh plan, then folders"; return 0; }
  echo "$PARCELS" | while IFS=: read -r n g what; do
    u=$(used_mb "$POOL/$n"); l=$(gb_to_mb "$g")
    lvl=OK; [ "$u" -gt $((l * 9 / 10)) ] && lvl=WARN; [ "$u" -gt "$l" ] && lvl=FAIL
    printf '%-4s %-8s %7s MB of %6s MB\n' "$lvl" "$n" "$u" "$l"
  done
  [ -f "$RES" ] && echo "reservation $(( $(stat -c %s "$RES") / 1048576 )) MB" || echo "reservation none"
}

case "${1:-plan}" in
  plan) plan ;; folders) folders ;; reserve) reserve ;; release) release ;; status) status ;;
  *) sed -n '3,10p' "$0"; exit 2 ;;
esac
