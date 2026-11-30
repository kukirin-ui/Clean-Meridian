#!/bin/sh
# 3.0.00: tools/gap_ingest.sh in a throwaway clone with a stand-in for the quote check (no internet): each new pack file
# is checked once, its results are committed and pushed, a second run finds nothing new, derived files are never packs.
R="$(cd "$(dirname "$0")/.." && pwd)"; T="$(mktemp -d)"; fails=0
ok() { if [ "$1" = 0 ]; then echo "ok   $2"; else echo "FAIL $2"; fails=$((fails+1)); fi; }
cd "$T" && git init -q --bare origin.git && git clone -q origin.git w 2>/dev/null && cd w || exit 1
git config user.email test@example.invalid; git config user.name test
mkdir -p tools knowledge/qa/gap/incoming; cp "$R/tools/gap_ingest.sh" tools/
cat > tools/qa_review.py <<'PY'
import sys, shutil
p = sys.argv[2]; b = p.rsplit(".", 1)[0]
shutil.copy(p, b + ".quotes_ok.jsonl"); open(b + ".quotes_bad.jsonl", "w").close()
print("2 items: quote found 2, card source 0, failed 0")
PY
cat > tools/qa_gap_check.py <<'PY'
import sys, shutil
p = sys.argv[1]; b = p.rsplit(".", 1)[0]
shutil.copy(p, b + ".gap_ok.jsonl"); open(b + ".gap_bad.jsonl", "w").close()
print("total: 2 pass, 0 fail")
PY
printf '{"id":"5.4-2001"}\n{"id":"5.4-2002"}\n' > knowledge/qa/gap/incoming/qa_5.4_g01.jsonl
git add -A; git commit -qm init; git branch -M 300-foundation; git push -q origin 300-foundation 2>/dev/null
out="$(sh tools/gap_ingest.sh)"
echo "$out" | grep -q "checked 1 files: 2 items pass both, 0 quotes not found on their page, 0 fail the pack rules"; ok $? "one pack file checked, counts right"
echo "$out" | grep -q "pushed"; ok $? "pushed"
git --git-dir="$T/origin.git" show --stat --format=%s 300-foundation | grep -q "qa_5.4_g01.quotes_ok.gap_ok.jsonl"; ok $? "the results are in the pushed commit"
sh tools/gap_ingest.sh | grep -q "nothing new"; ok $? "a second run checks nothing again (derived files are not packs)"
[ "$fails" = 0 ] && echo "all passed" || { echo "$fails failed"; exit 1; }
