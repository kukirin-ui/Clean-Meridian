#!/bin/sh
# Upload Meridian's models to the release 14Qwen3.5_4B (kukirin-ui/meridian-releases), from Termux's ~/models.
# Safe on a bad connection: the model goes up in 256 MiB parts; each file is tried up to 6 times; files already up are
# skipped; if it stops, run it again and it continues. Order: the 0.6B embedding model, the 14 adapters, then the parts.
#   sh tools/upload-models.sh
set -u
R=kukirin-ui/meridian-releases; T=14Qwen3.5_4B; P="$HOME/pack"
cd "$HOME/models" || { echo "No ~/models"; exit 1; }
mkdir -p "$P"
EMB=$(ls Qwen3-Embedding-0.6B*.gguf 2>/dev/null | head -n 1)
[ -n "$EMB" ] && echo "Embedding model: $EMB" || echo "NOTE: no Qwen3-Embedding-0.6B*.gguf in ~/models (tell Claude where it is)"
gh release view "$T" -R "$R" >/dev/null 2>&1 || gh release create "$T" -R "$R" --latest=false --title "$T" \
  --notes "Meridian's models: the 0.6B embedding model (part of Meridian) and the Qwen3.5-4B preset (the model in parts, and its 14 adapters). Meridian Core downloads these; nothing to do by hand." || exit 1
if [ ! -f "$P/split.ok" ]; then
  rm -f "$P"/*.part*
  echo "Splitting the model into 256 MiB parts..."
  split -b 256M -d -a 2 Qwen3.5-4B-Q4_K_M.gguf "$P/Qwen3.5-4B-Q4_K_M.gguf.part" && touch "$P/split.ok" || exit 1
fi
FILES="$EMB $(ls Qwen3.5-4B.*.lora.gguf) $(ls "$P"/Qwen3.5-4B-Q4_K_M.gguf.part*)"
if [ ! -s "$P/SHA256SUMS.txt" ]; then
  echo "Checksums..."
  sha256sum Qwen3.5-4B-Q4_K_M.gguf $FILES | sed 's#  .*/#  #' > "$P/SHA256SUMS.txt" || exit 1
fi
for f in $FILES "$P/SHA256SUMS.txt"; do
  n=$(basename "$f"); s=$(wc -c < "$f" | tr -d ' ')
  have=$(gh release view "$T" -R "$R" --json assets --jq ".assets[] | select(.name==\"$n\") | .size" 2>/dev/null)
  [ "$have" = "$s" ] && { echo "OK $n"; continue; }
  ok=0
  for i in 1 2 3 4 5 6; do
    echo "UP $n (try $i)"
    gh release upload "$T" "$f" -R "$R" --clobber && { ok=1; break; }
    sleep 20
  done
  [ $ok = 1 ] || { echo "STOPPED at $n. Run it again: sh tools/upload-models.sh (it continues)"; exit 1; }
done
echo UPLOADED
