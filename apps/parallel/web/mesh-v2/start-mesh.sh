#!/usr/bin/env bash
# Start the mesh worker. It loads each ticked model (mesh.json) with llama-server when a job needs it;
# at most keep_loaded models stay up. Parallel writes mesh.json from the models you tick.
cd "$(dirname "$0")" || exit 1
mkdir -p logs
n=$(python3 -c 'import json; print(len(json.load(open("mesh.json")).get("models", [])))' 2>/dev/null || echo 0)
if [ "$n" -eq 0 ]; then echo "No models in mesh.json. Tick at least one model in Parallel, then start the mesh."; exit 1; fi
command -v "${LLAMA:-llama-server}" >/dev/null || { echo "llama-server is not installed: pkg install llama-cpp"; exit 1; }
echo "Mesh worker with $n model(s)."
exec python3 worker.py
