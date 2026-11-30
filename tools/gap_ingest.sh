#!/data/data/com.termux/files/usr/bin/sh
# 3.0.00: the phone's half of taking a gap pack in (knowledge/qa/qa_gap_brief_v1.md). The packs are in
# knowledge/qa/gap/incoming/. For each pack file not checked yet:
#   1. tools/qa_review.py verify   opens every source.url and looks for the quote word for word (needs the phone's internet)
#   2. tools/qa_gap_check.py     fields, slot, id range, key facts in the answer, no duplicate, the slot's own rules
# Then it commits the results (<file>.quotes_ok.jsonl, .quotes_bad.jsonl, .quotes_ok.gap_ok.jsonl, .gap_bad.jsonl) and
# pushes them to 300-foundation. The items that passed both go into the library from there (build, tests, training data).
# Run it again after new pack files arrive: files already checked are skipped. It never deletes anything.
#   sh ~/300-foundation/tools/gap_ingest.sh

cd "$(dirname "$0")/.." 2>/dev/null || { echo "the clone is not there"; exit 0; }
IN=knowledge/qa/gap/incoming
[ "$(git rev-parse --abbrev-ref HEAD 2>/dev/null)" = "300-foundation" ] || { echo "switch to 300-foundation first: git checkout 300-foundation"; exit 0; }
git pull -q --ff-only origin 300-foundation 2>/dev/null || echo "could not pull; checking what is here"

n=0
for f in "$IN"/qa_*.jsonl; do
  [ -f "$f" ] || continue
  case "$f" in *.quotes_*|*.gap_*) continue ;; esac
  b="${f%.jsonl}"
  [ -f "$b.quotes_ok.jsonl" ] && continue
  echo "== $(basename "$f")"
  python3 tools/qa_review.py verify "$f" | sed -n '1p'
  python3 tools/qa_gap_check.py "$b.quotes_ok.jsonl" | tail -1
  n=$((n+1))
done
[ "$n" = 0 ] && { echo "nothing new in $IN"; exit 0; }

ok=$(cat "$IN"/*.quotes_ok.gap_ok.jsonl 2>/dev/null | grep -c .)
qbad=$(cat "$IN"/*.quotes_bad.jsonl 2>/dev/null | grep -c .)
gbad=$(cat "$IN"/*.quotes_ok.gap_bad.jsonl 2>/dev/null | grep -c .)
echo "checked $n files: $ok items pass both, $qbad quotes not found on their page, $gbad fail the pack rules"
git add "$IN"
git commit -q -m "Gap packs checked on the phone: $ok pass, $qbad quotes not on the page, $gbad fail the pack rules" && \
  { git push -q origin 300-foundation && echo "pushed: tell Claude the packs are checked" || echo "committed; the push failed, run: git push origin 300-foundation"; }
