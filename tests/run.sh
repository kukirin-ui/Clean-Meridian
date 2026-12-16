#!/bin/sh
# Full repository test runner (3.0.30: every test of the repo, in CI too).
# Runs tests/*.js, *.py, *.cjs and *.sh except the helpers other tests load. Each test has a finite timeout (page tests 600 s,
# the rest 300 s); a test that times out fails. Without Playwright a page test is SKIP, never PASS; with --strict a SKIP fails.
#   sh tests/run.sh                         every test
#   sh tests/run.sh nullcloudtest           one test by name
#   sh tests/run.sh --shard 2/4             the second quarter (CI runs four shards side by side)
#   sh tests/run.sh --skip-listed FILE      leave out the tests FILE names (CI: the ones build.yml already runs in its own steps)
#   sh tests/run.sh --strict                a page test that cannot run (no Playwright) fails instead of being skipped
# Logs: out/test-logs/<name>.log. Needs: node, python3, sh; page tests NODE_PATH with playwright and CHROME_PATH (or Playwright's
# Chromium); tests/navguardtest.sh, ncnettest.sh and sysreadtest.sh need ANDROID_JAR (android.jar).
# Not here (need tools this runner does not have): tests/auralis/run.sh (kotlinc and the Kokoro voice), tests/termux/run.sh
# (Termux's bash path; CI runs it in its own step).
cd "$(dirname "$0")/.." || exit 1
ONLY=""; SHARD=1; OF=1; LISTED=""; STRICT=0
while [ $# -gt 0 ]; do
  case "$1" in
    --shard) SHARD=${2%/*}; OF=${2#*/}; shift 2 ;;
    --skip-listed) LISTED=$2; shift 2 ;;
    --strict) STRICT=1; shift ;;
    *) ONLY=$1; shift ;;
  esac
done
python3 tools/assemble.py > /dev/null || { echo "FAIL assemble (python3 tools/assemble.py)"; exit 1; }
mkdir -p out/test-logs
HAS_PLAYWRIGHT=1
node -e 'require("playwright")' >/dev/null 2>&1 || HAS_PLAYWRIGHT=0
fail=0; pass=0; skip=0; i=0; failed=""
# Plain-Java regression tests for Android build-time helpers that have no Android framework dependency.
# Run this check on the full suite, or when it is explicitly selected; do not surprise unrelated single-test runs.
if [ -z "$ONLY" ] || [ "$ONLY" = "NetEvidenceGateTest" ]; then
  if [ -f tests/java/NetEvidenceGateTest.java ]; then
    if command -v javac >/dev/null 2>&1 && command -v java >/dev/null 2>&1; then
      JAVA_OUT=out/test-java-classes
      rm -rf "$JAVA_OUT"; mkdir -p "$JAVA_OUT"
      if javac --release 8 -d "$JAVA_OUT" apps/parallel/build-java/com/meridian/shell/SingleFlightGate.java tests/java/NetEvidenceGateTest.java > out/test-logs/java-net-evidence.log 2>&1 \
        && java -cp "$JAVA_OUT" com.meridian.shell.NetEvidenceGateTest >> out/test-logs/java-net-evidence.log 2>&1; then
        echo "PASS NetEvidenceGateTest"
        pass=$((pass+1))
      else
        echo "FAIL NetEvidenceGateTest"
        cat out/test-logs/java-net-evidence.log | tail -25 | sed 's/^/    | /'
        fail=$((fail+1)); failed="$failed NetEvidenceGateTest"
      fi
      rm -rf "$JAVA_OUT"
    else
      echo "SKIP NetEvidenceGateTest (javac/java unavailable)"
      skip=$((skip+1))
    fi
  fi
fi
for t in tests/*.js tests/*.py tests/*.cjs tests/*.sh; do
  [ -f "$t" ] || continue
  n=$(basename "$t"); ext=${n##*.}; n=${n%.*}
  case "$n" in bridges|chrome|chatseed|corepack|localsandbox|fakeports|harness|pwdiag|pulsefake|run) continue ;; esac
  [ -n "$ONLY" ] && [ "$ONLY" != "$n" ] && continue
  # pagesweep taps every button of every page on a fresh page each (68 shards, hours): its own workflow runs it
  # (.github/workflows/pagesweep.yml, by hand); here only when named
  if [ -z "$ONLY" ] && [ "$n" = pagesweep ]; then echo "ELSEWHERE pagesweep (by hand: .github/workflows/pagesweep.yml, or sh tests/run.sh pagesweep)"; continue; fi
  if [ -z "$ONLY" ] && [ -n "$LISTED" ] && grep -Eq "(^|[^A-Za-z0-9_.-])$n([^A-Za-z0-9_-]|$)" "$LISTED"; then continue; fi
  i=$((i+1)); [ -z "$ONLY" ] && [ $(( (i - 1) % OF + 1 )) -ne "$SHARD" ] && continue
  page=0; [ "$ext" = js ] && grep -q "require(['\"]playwright['\"]" "$t" && page=1
  if [ "$page" = 1 ] && [ "$HAS_PLAYWRIGHT" = 0 ]; then
    if [ "$STRICT" = 1 ]; then echo "FAIL $n (Playwright unavailable)"; fail=$((fail+1)); failed="$failed $n"; else echo "SKIP $n (Playwright unavailable)"; skip=$((skip+1)); fi
    continue
  fi
  limit=300; [ "$page" = 1 ] && limit=600
  s=$(date +%s)
  case "$ext" in
    js|cjs) timeout --kill-after=10 "$limit" node "$t" > "out/test-logs/$n.log" 2>&1 ;;
    py) timeout --kill-after=10 "$limit" python3 "$t" > "out/test-logs/$n.log" 2>&1 ;;
    sh) timeout --kill-after=10 "$limit" sh "$t" > "out/test-logs/$n.log" 2>&1 ;;
  esac
  rc=$?; d=$(( $(date +%s) - s ))
  if [ $rc -eq 0 ]; then echo "PASS $n (${d}s)"; pass=$((pass+1))
  else
    [ $rc -eq 124 ] && why="timed out after ${limit}s" || why="exit $rc"
    echo "FAIL $n ($why, ${d}s)"; grep -E '^FAIL|Error|error:' "out/test-logs/$n.log" | head -8 | sed 's/^/    /'; tail -25 "out/test-logs/$n.log" | sed 's/^/    | /'
    fail=$((fail+1)); failed="$failed $n"
  fi
done
echo "SUMMARY PASS=$pass SKIP=$skip FAIL=$fail${failed:+ (failed:$failed)}"
[ $fail -eq 0 ]
