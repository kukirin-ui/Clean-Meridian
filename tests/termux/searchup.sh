#!/bin/sh
# 3.0.15 search by meaning's start (knowledge/pack/scripts/search-up.sh, the text Core runs in Termux for Health › Repair):
# on Linux with the llama-server stand-in. Ready means a real embedding answer; the servers keep running when the job's
# process group is killed (as when Termux's job ends); an error, a silent kill (Android), a missing model and a slow load
# each end with their own reason and a non-zero exit (the old repair ended "exit 0" whatever happened).
#   sh tests/termux/searchup.sh      (needs python3, curl, setsid; ports 8085 and 8086 free)
set -u
R=$(cd "$(dirname "$0")/../.." && pwd); T=$(mktemp -d)
mkdir -p "$T/home/.meridian/bin" "$T/home/models" "$T/bin"
cp "$R/tests/termux/llama-server-standin.py" "$T/bin/llama-server"; chmod +x "$T/bin/llama-server"
cp "$R/knowledge/pack/vector-search-server.py" "$R/knowledge/pack/build_vectors.py" "$T/home/.meridian/bin/"; echo "$R" > "$T/home/.meridian/embedding-repo-path"
head -c 1000 /dev/urandom > "$T/home/models/Qwen3-Embedding-0.6B-Q8_0.gguf"
S="$R/knowledge/pack/scripts/search-up.sh"
stop() { pkill -f "$T/bin/llama-server" 2>/dev/null; pkill -f "$T/home/.meridian/bin/vector-search-server.py" 2>/dev/null; sleep 1; }
# the job runs in its own process group, like Termux's RUN_COMMAND job; afterwards the whole group is killed
run() { ( export HOME="$T/home" PATH="$T/bin:$PATH" MERIDIAN_SEARCH_STABLE=1 "$@"; exec setsid bash "$S" ) > "$T/out" 2>&1; echo $? > "$T/code"; }
code() { cat "$T/code"; }
up() { curl -fsS -m 3 "http://127.0.0.1:$1/health" >/dev/null 2>&1; }
fails=0; ok() { if eval "$1"; then echo "ok   $2"; else echo "FAIL $2"; sed 's/^/     | /' "$T/out"; fails=$((fails+1)); fi; }
stop
if up 8085 || up 8086; then echo "ports 8085/8086 are taken here; free them first"; exit 1; fi

run
ok '[ "$(code)" = 0 ] && grep -q "^READY embed=8085 search=8086" "$T/out"' "it starts both and says READY only after a real embedding answer"
ok 'grep -q "^STEP 1/4" "$T/out" && grep -q "^STEP 4/4" "$T/out"' "it says each step (Core shows them while Repair runs)"
sleep 2
ok 'up 8085 && up 8086' "both still answer after the job ended (started detached: setsid nohup, stdin /dev/null)"
run
ok '[ "$(code)" = 0 ] && grep -q "OK embedding already answers" "$T/out"' "a second Repair while it runs: nothing started twice, READY"
stop
# 3.0.37 a closed port (Chat › Tweaks › llama.cpp › 8085): with its own build it starts from the pod's build only
mkdir -p "$T/home/.meridian/ports/8085/bin"; cp "$T/bin/llama-server" "$T/home/.meridian/ports/8085/bin/llama-server"
printf 'echo "OK port 8085: own build, CPU build (no Vulkan)"\n' > "$T/home/.meridian/ports/8085/ensure.sh"
run
ok '[ "$(code)" = 0 ] && grep -q "OK llama.cpp: port 8085.s own build" "$T/out" && pgrep -f "$T/home/.meridian/ports/8085/bin/llama-server" >/dev/null' "a closed port: it starts from the pod's own build"
pkill -f "$T/home/.meridian/ports/8085/bin/llama-server" 2>/dev/null; stop
# its build not there yet: it says so and starts nothing (no Termux package behind the owner's back)
rm -rf "$T/home/.meridian/ports/8085/bin"; printf 'echo "BUILDING port 8085: building CPU build (no Vulkan) now"\n' > "$T/home/.meridian/ports/8085/ensure.sh"
run
ok '[ "$(code)" = 1 ] && grep -q "^FAILED NOBUILD port 8085 runs only its own build" "$T/out" && ! pgrep -f "$T/bin/llama-server" >/dev/null' "its build not ready: FAILED NOBUILD, nothing started"
stop
# the Termux package only when that is the port's own choice
printf 'echo "OK port 8085: Termux package (no build)"\n' > "$T/home/.meridian/ports/8085/ensure.sh"
run
ok '[ "$(code)" = 0 ] && grep -q "OK llama.cpp: the Termux package, port 8085.s choice" "$T/out"' "its preset is the Termux package: the package runs it"
stop; rm -rf "$T/home/.meridian/ports"

run env MERIDIAN_STANDIN=error
ok '[ "$(code)" = 1 ] && grep -q "^FAILED the server stopped while starting: error: failed to load model" "$T/out"' "a server that stops with an error: FAILED with its own error line, exit 1"
ok '[ -f "$T/home/.meridian/logs/embedding-server.log.first" ]' "after a failed first try, a second one (without -ub and warmup); the first log is kept"
stop
run env MERIDIAN_STANDIN=killed
ok '[ "$(code)" = 1 ] && grep -q "^KILLED .*Android stopped it" "$T/out"' "a server that vanishes with no word: KILLED (Android), exit 1, not exit 0"
stop
run env MERIDIAN_STANDIN=slow MERIDIAN_SEARCH_WAIT=3
ok '[ "$(code)" = 2 ] && grep -q "^UNRESOLVED still loading" "$T/out"' "a model still loading when the wait ends: UNRESOLVED, exit 2"
stop
mv "$T/home/models/Qwen3-Embedding-0.6B-Q8_0.gguf" "$T/keep"
run
ok '[ "$(code)" = 1 ] && grep -q "^FAILED embedding model missing" "$T/out"' "no model: FAILED with the path, exit 1"
mv "$T/keep" "$T/home/models/Qwen3-Embedding-0.6B-Q8_0.gguf"
rm "$T/home/.meridian/bin/vector-search-server.py"
run
ok '[ "$(code)" = 1 ] && grep -q "^FAILED search is not installed" "$T/out"' "no search tools: FAILED, exit 1"
stop; rm -rf "$T"
[ $fails = 0 ] && echo "all passed" || { echo "$fails failed"; exit 1; }
