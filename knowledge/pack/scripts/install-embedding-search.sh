#!/data/data/com.termux/files/usr/bin/bash
# Install safe local command wrappers for Meridian embedding search.
set -eu
REPO="$(cd "$(dirname "$0")/../../.." && pwd)"
BIN="$HOME/.meridian/bin"
mkdir -p "$BIN"
cp "$REPO/knowledge/pack/scripts/embedding-server.sh" "$BIN/embedding-server.sh.new"
cp "$REPO/knowledge/pack/scripts/stop-embedding-server.sh" "$BIN/stop-embedding-server.sh.new"
cp "$REPO/knowledge/pack/scripts/start-vector-search-server.sh" "$BIN/start-vector-search-server.sh.new"
cp "$REPO/knowledge/pack/scripts/stop-vector-search-server.sh" "$BIN/stop-vector-search-server.sh.new"
cp "$REPO/knowledge/pack/vector-search-server.py" "$BIN/vector-search-server.py.new"
cp "$REPO/knowledge/pack/build_vectors.py" "$BIN/build_vectors.py.new"
cp "$REPO/knowledge/pack/scripts/search-up.sh" "$BIN/search-up.sh.new"
chmod 700 "$BIN/embedding-server.sh.new" "$BIN/stop-embedding-server.sh.new" "$BIN/start-vector-search-server.sh.new" "$BIN/stop-vector-search-server.sh.new" "$BIN/vector-search-server.py.new" "$BIN/build_vectors.py.new" "$BIN/search-up.sh.new"
# Keep a backup of an existing installer-managed script; never overwrite silently.
for name in embedding-server.sh stop-embedding-server.sh start-vector-search-server.sh stop-vector-search-server.sh vector-search-server.py build_vectors.py search-up.sh; do
  if [ -e "$BIN/$name" ]; then
    if cmp -s "$BIN/$name" "$BIN/$name.new"; then rm -f "$BIN/$name.new"; continue; fi
    backup="$BIN/$name.backup.$(date +%Y%m%d-%H%M%S)"
    mv "$BIN/$name" "$backup"
    echo "BACKUP $backup"
  fi
  mv "$BIN/$name.new" "$BIN/$name"
done
cat > "$BIN/meridian-embedding" <<'MERIDIAN_CMD'
#!/data/data/com.termux/files/usr/bin/bash
set -eu
REPO='__REPO__'
BIN="$HOME/.meridian/bin"
export MERIDIAN_REPO="$REPO"
PACK="$REPO/knowledge/pack/build_vectors.py"
PORT=8085
case "${1:-status}" in
  start) exec bash "$BIN/search-up.sh" ;;
  stop) "$BIN/stop-vector-search-server.sh" || true; exec "$BIN/stop-embedding-server.sh" ;;
  build)
    if ! curl -fsS "http://127.0.0.1:$PORT/health" >/dev/null 2>&1; then echo "ERROR embedding server is not healthy; run meridian-embedding start"; exit 2; fi
    if [ "$#" -gt 1 ]; then python3 "$PACK" --url "http://127.0.0.1:$PORT" --resume "${@:2}"; else python3 "$PACK" --url "http://127.0.0.1:$PORT" --resume; fi
    "$BIN/stop-vector-search-server.sh" >/dev/null 2>&1 || true
    exec "$BIN/start-vector-search-server.sh"
    ;;
  status)
    MODEL="$HOME/models/Qwen3-Embedding-0.6B-Q8_0.gguf"
    if [ -f "$MODEL" ]; then echo "MODEL found $MODEL ($(wc -c < "$MODEL") bytes)"; else echo "MODEL missing $MODEL"; fi
    if curl -fsS "http://127.0.0.1:$PORT/health" >/dev/null 2>&1; then echo "EMBED_SERVER healthy port=$PORT"; else echo "EMBED_SERVER offline port=$PORT"; fi
    if curl -fsS "http://127.0.0.1:8086/health" >/dev/null 2>&1; then echo "SEARCH_PROXY reachable port=8086"; else echo "SEARCH_PROXY offline port=8086"; fi
    for f in "$HOME"/.meridian/cards-*.vec; do [ -f "$f" ] || continue; echo "INDEX $f $(wc -c < "$f") bytes"; done
    for f in "$HOME"/.meridian/cards-*.vec.progress.json; do [ -f "$f" ] || continue; echo "PROGRESS $(cat "$f")"; done
    ;;
  *) echo "Usage: meridian-embedding {start|stop|build|status}"; exit 64 ;;
esac
MERIDIAN_CMD
# Inject absolute repo path as a safely shell-quoted single-quoted literal.
python3 - "$BIN/meridian-embedding" "$REPO" <<'PY'
import sys
from pathlib import Path
p=Path(sys.argv[1]); repo=sys.argv[2]
q="'"+repo.replace("'", "'\\''")+"'"
s=p.read_text().replace("'__REPO__'", q)
p.write_text(s)
PY
chmod 700 "$BIN/meridian-embedding"
echo "INSTALLED $BIN/meridian-embedding"
echo "Commands: meridian-embedding start | build | status | stop"
# Persistent config for the search server launcher.
echo "$REPO" > "$HOME/.meridian/embedding-repo-path"
echo "Model expected at ~/models/Qwen3-Embedding-0.6B-Q8_0.gguf; index builder uses CPU embeddings in batches of 32."
