#!/data/data/com.termux/files/usr/bin/sh
# 3.0.00: the daily merge of what the family learned in use. Core's Caretaker writes the verified work to
# Download/meridian-train every day and then starts this script through Termux (no cron needed); it can also be run by hand:
#   sh ~/300-foundation/tools/learn_daily.sh
# It merges the exports into knowledge/qa/train (tools/slot_data.py exports: no duplicates, nothing that looks like a key),
# writes a slot's new version only once it has gained MIN rows (default 100), commits and pushes to 300-foundation.
# It never touches another branch, never runs on a working tree with your own changes, and never deletes a file.
# Each slot that got a new version prints "ready <slot> <rows>"; Core turns those lines into one notice.

MIN="${MIN:-100}"
cd "$(dirname "$0")/.." 2>/dev/null || { echo "learn: the clone is not there"; exit 0; }
note() { command -v termux-notification >/dev/null 2>&1 && termux-notification --id meridian-learn --title "Meridian learning" --content "$1" >/dev/null 2>&1; echo "learn: $1"; }

branch="$(git rev-parse --abbrev-ref HEAD 2>/dev/null)"
[ "$branch" = "300-foundation" ] || { note "skipped: the clone is on $branch, not 300-foundation"; exit 0; }
[ -z "$(git status --porcelain 2>/dev/null)" ] || { note "skipped: the clone has your own uncommitted changes"; exit 0; }
git pull -q --ff-only origin 300-foundation 2>/dev/null || note "could not pull; merging into the local branch"

log="$(python3 tools/slot_data.py exports --min "$MIN" 2>&1)"
echo "$log"
git add knowledge/qa/train 2>/dev/null
if git diff --cached --quiet 2>/dev/null; then echo "learn: nothing new to commit"; exit 0; fi

slots="$(echo "$log" | sed -n 's/^ready \([a-z-]*\) \([0-9]*\)$/\1 +\2/p' | tr '\n' ' ')"
git commit -q -m "Training data: rows learned in use ($(date +%F)): ${slots:-new rows}" || { note "commit failed"; exit 0; }
if git push -q origin 300-foundation 2>/dev/null; then echo "learn: pushed"; else note "committed, but the push failed; it goes with your next push"; fi
