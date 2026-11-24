#!/bin/sh
# 3.0.00: tools/learn_daily.sh in a throwaway clone: it skips another branch and your own changes, commits and pushes
# the merged rows once, prints the "ready" lines Core turns into a notice, and commits nothing the second time.
R="$(cd "$(dirname "$0")/.." && pwd)"; T="$(mktemp -d)"; fails=0
ok() { if [ "$1" = 0 ]; then echo "ok   $2"; else echo "FAIL $2"; fails=$((fails+1)); fi; }
cd "$T" && git init -q --bare origin.git && git clone -q origin.git w 2>/dev/null && cd w || exit 1
git config user.email test@example.invalid; git config user.name test
mkdir -p tools knowledge/qa/train; cp "$R/tools/learn_daily.sh" tools/
cat > tools/slot_data.py <<'PY'
import sys
assert sys.argv[1] == "exports" and sys.argv[sys.argv.index("--min") + 1] == "100"
open("knowledge/qa/train/worker-shell_v2.jsonl", "w").write("{}\n")
print("worker-shell    628 rows + 120 learned while in use"); print("ready worker-shell 120")
PY
echo x > knowledge/qa/train/keep.txt; git add -A; git commit -qm init; git branch -M 300-foundation; git push -q origin 300-foundation 2>/dev/null
git checkout -qb main; sh tools/learn_daily.sh | grep -q "not 300-foundation"; ok $? "another branch is skipped"
git checkout -q 300-foundation; echo mine > mine.txt; sh tools/learn_daily.sh | grep -q "uncommitted"; ok $? "your own changes are never committed"; mv mine.txt "$T/"
out="$(sh tools/learn_daily.sh)"
echo "$out" | grep -q "^ready worker-shell 120$"; ok $? "the ready line reaches Core"
echo "$out" | grep -q "learn: pushed"; ok $? "pushed"
git --git-dir="$T/origin.git" log -1 --format=%s 300-foundation | grep -q "worker-shell +120"; ok $? "the commit names the slot"
sh tools/learn_daily.sh | grep -q "nothing new to commit"; ok $? "a second run commits nothing"
[ "$fails" = 0 ] && echo "all passed" || { echo "$fails failed"; exit 1; }
