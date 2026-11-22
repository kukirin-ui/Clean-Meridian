#!/bin/sh
# Runs the web tests on the assembled apps (out/assets). Android bridges are mocks; a phone is still the final check.
#   sh tests/run.sh              every test
#   sh tests/run.sh glasstest    one test (name without the extension)
# Needs node with playwright (NODE_PATH) and python3. The Java guard tests (*.sh) need ANDROID_JAR and run on their own.
cd "$(dirname "$0")/.." || exit 1
python3 tools/assemble.py > /dev/null || exit 1
fail=0
for t in tests/*.js tests/*.py; do
  n=$(basename "$t"); n=${n%.*}
  case "$n" in bridges|chrome|chatseed|localsandbox|fakeports) continue ;; esac   # helpers, not tests
  [ -n "$1" ] && [ "$1" != "$n" ] && continue
  if [ "${t##*.}" = js ]; then node "$t" > out/test.log 2>&1; else python3 "$t" > out/test.log 2>&1; fi
  if [ $? -eq 0 ]; then echo "ok   $n"; else echo "FAIL $n"; grep -i '^fail' out/test.log | head -5; fail=1; fi
done
exit $fail
