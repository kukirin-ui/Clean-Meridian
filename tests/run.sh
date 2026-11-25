#!/bin/sh
# Full repository test runner. Browser suites require Playwright; unavailable browser suites are
# reported as SKIP (never counted as PASS). Each test has a finite timeout.
# Usage: sh tests/run.sh [test-name-without-extension]
cd "$(dirname "$0")/.." || exit 1
python3 tools/assemble.py > /dev/null || exit 1
fail=0; pass=0; skip=0
HAS_PLAYWRIGHT=1
node -e 'require("playwright")' >/dev/null 2>&1 || HAS_PLAYWRIGHT=0
for t in tests/*.js tests/*.py; do
  n=$(basename "$t"); n=${n%.*}
  case "$n" in bridges|chrome|chatseed|localsandbox|fakeports|harness) continue ;; esac
  [ -n "$1" ] && [ "$1" != "$n" ] && continue
  if [ "${t##*.}" = js ] && [ "$HAS_PLAYWRIGHT" = 0 ] && grep -q "require(['\"]playwright['\"]" "$t"; then
    echo "SKIP $n (Playwright unavailable)"; skip=$((skip+1)); continue
  fi
  if [ "${t##*.}" = js ]; then timeout 45 node "$t" > out/test.log 2>&1; else timeout 45 python3 "$t" > out/test.log 2>&1; fi
  if [ $? -eq 0 ]; then echo "PASS $n"; pass=$((pass+1)); else echo "FAIL $n"; grep -i '^fail\|error\|timed out' out/test.log | head -5; fail=1; fi
done
echo "SUMMARY PASS=$pass SKIP=$skip FAIL=$fail"
exit $fail
