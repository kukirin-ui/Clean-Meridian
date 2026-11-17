#!/bin/sh
# Isolation test (2.5.9): an edit in shared/web reaches no app until that app is pinned to it, and then only that app.
# Runs in a throwaway git worktree, so the real tree is never touched.   sh tests/pinstest.sh
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
WT=$(mktemp -d)
cleanup() { cd "$ROOT"; git worktree remove --force "$WT" >/dev/null 2>&1 || true; rm -rf "$WT"; }
trap cleanup EXIT
git -C "$ROOT" worktree add -q --detach "$WT" HEAD
# the worktree gets the working copy of the files this test needs (they may not be committed yet)
cp "$ROOT/tools/assemble.py" "$ROOT/tools/pins.py" "$WT/tools/"
for a in chat gaming parallel nullcloud core; do cp "$ROOT/apps/$a/web/shared.lock.json" "$WT/apps/$a/web/"; done
cd "$WT"
fails=0
ok() { if [ "$1" = 0 ]; then echo "ok   $2"; else echo "FAIL $2"; fails=$((fails + 1)); fi; }
python3 tools/assemble.py > /dev/null
cp -r out/assets /tmp/pins-before.$$
# 1. break a shared file every app inlines
printf '\n/* BROKEN EDIT */ this is not javascript (\n' >> shared/web/mshell.js
python3 tools/assemble.py > /dev/null
diff -r /tmp/pins-before.$$ out/assets > /dev/null; ok $? "a broken edit in shared/web/mshell.js changes no app while none is pinned to it"
python3 tools/pins.py status > /tmp/pins-st.$$; grep -q "pinned behind" /tmp/pins-st.$$; ok $? "pins.py status shows which apps are behind"; rm -f /tmp/pins-st.$$
# 2. pin Chat only: Chat gets the edit, the other four stay exactly as they were
python3 tools/pins.py pin chat mshell.js > /dev/null
python3 tools/assemble.py > /dev/null
grep -q "BROKEN EDIT" out/assets/www/index.html; ok $? "after pinning Chat, Chat builds with the new version"
same=0
for d in www_gaming www_parallel www_nullcloud hub; do diff -r "/tmp/pins-before.$$/$d" "out/assets/$d" > /dev/null || same=1; done
ok $same "Gaming, Parallel, NullCloud and Core stay byte for byte the same"
# 3. an item used without a pin stops the build
python3 - <<'EOF'
import json; p = "apps/gaming/web/shared.lock.json"; d = json.load(open(p)); d.pop("mshell.js"); json.dump(d, open(p, "w"))
EOF
if python3 tools/assemble.py > /tmp/pins-err.$$ 2>&1; then r=1; else grep -q "without a pin" /tmp/pins-err.$$ && r=0 || r=1; fi
ok $r "an app that uses a shared item without a pin does not build (fail closed)"
rm -rf /tmp/pins-before.$$ /tmp/pins-err.$$
[ "$fails" = 0 ] && echo "all ok" || { echo "$fails FAILED"; exit 1; }
