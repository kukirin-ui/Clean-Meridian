#!/data/data/com.termux/files/usr/bin/bash
# tools/qa_push.sh: put every verified Q&A pack (cards and branches) into the repo and push it to 300-foundation.
#   bash tools/qa_push.sh            verify what is not verified yet, copy, build training files, commit, push
# Source: ~/storage/downloads/meridian-qa/qa_*_part*.jsonl (the reviewer's replies, saved there)
# Repo:   knowledge/qa/verified/*.quotes_ok.jsonl (quotes found on the page or the card's own source)
#         knowledge/qa/train/<slot>_vN.jsonl + knowledge_<slot>.json + holdout_vN.jsonl (tools/qa_to_train.py)
set -u
REPO="$(cd "$(dirname "$0")/.." && pwd)"; QA="$HOME/storage/downloads/meridian-qa"
cd "$REPO" || exit 1
git pull -q --rebase origin 300-foundation || { echo "git pull failed: fix it, then run again"; exit 1; }
mkdir -p knowledge/qa/verified knowledge/qa/train
n=0
for f in "$QA"/qa_*_part[0-9][0-9].jsonl; do
  [ -f "$f" ] || continue
  ok="${f%.jsonl}.quotes_ok.jsonl"
  [ -f "$ok" ] && [ "$ok" -nt "$f" ] || python3 tools/qa_review.py verify "$f" | grep -E "items:|card fixes"
  [ -f "$ok" ] && cp "$ok" knowledge/qa/verified/ && n=$((n+1))
done
echo "verified packs in the repo: $n"
[ "$n" -gt 0 ] || exit 1
# the training files are built inside the repo (MERIDIAN_TRAIN_DIR), not in Download
MERIDIAN_TRAIN_DIR="$REPO/knowledge/qa/train" python3 tools/qa_to_train.py knowledge/qa/verified/*.quotes_ok.jsonl
[ -f "$QA/card_fixes.jsonl" ] && cp "$QA/card_fixes.jsonl" knowledge/qa/card_fixes.jsonl
git add knowledge/qa/verified knowledge/qa/train knowledge/qa/card_fixes.jsonl 2>/dev/null
git commit -q -m "knowledge/qa: $n verified packs, training files per adapter slot" || { echo "nothing new to commit"; exit 0; }
git push -q origin HEAD:300-foundation && echo "pushed: $(git log --oneline -1)"
