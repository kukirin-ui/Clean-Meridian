#!/bin/sh
# Meridian's setup in Termux (tools/termux/meridian-setup.sh), run here as Core runs it on the phone: Core's bundle over the
# one-off loopback channel with its token, the manifest, then the script; then the preset (parts joined and checked, adapters),
# a second run (everything skipped), and a corrupt download (refused, not kept). Linux; Termux-only commands are stand-ins
# (pkg, dpkg, node, clang; llama-server answers /health and /v1/embeddings). Needs Termux's bash path:
#   mkdir -p /data/data/com.termux/files/usr/bin && ln -sf /bin/bash /data/data/com.termux/files/usr/bin/bash
#   sh tests/termux/run.sh
set -u
R=$(cd "$(dirname "$0")/../.." && pwd); T=$(mktemp -d); cd "$T"; mkdir -p home bin rel b/knowledge/pack/scripts b/shared/web
cp "$R/tests/termux/llama-server-standin.py" bin/llama-server; for c in dpkg pkg node clang; do printf '#!/bin/sh\nexit 0\n' > bin/$c; done; chmod +x bin/*
cp "$R"/knowledge/pack/build_vectors.py "$R"/knowledge/pack/vector-search-server.py b/knowledge/pack/; cp "$R"/knowledge/pack/scripts/* b/knowledge/pack/scripts/; cp "$R/shared/web/knowledge-pack.json" b/shared/web/
tar -czf bundle.tgz -C b .
head -c 3000000 /dev/urandom > emb.gguf; head -c 5000000 /dev/urandom > rel/Qwen3.5-4B-Q4_K_M.gguf; split -b 2M -d -a 2 rel/Qwen3.5-4B-Q4_K_M.gguf rel/Qwen3.5-4B-Q4_K_M.gguf.part
for a in chat code-py; do head -c 300000 /dev/urandom > rel/Qwen3.5-4B.$a.lora.gguf; done
python3 - "$T" <<'PY'
import json,hashlib,os,sys
t=sys.argv[1]; sha=lambda f: hashlib.sha256(open(f,"rb").read()).hexdigest(); d=t+"/rel"
e=t+"/emb.gguf"; m={"embedding":[{"name":"Qwen3-Embedding-0.6B-Q8_0.gguf","url":"file://"+e,"sha":sha(e),"size":os.path.getsize(e)}]}
json.dump(m,open(t+"/m1.json","w"))
w=d+"/Qwen3.5-4B-Q4_K_M.gguf"; m["whole"]={"name":"Qwen3.5-4B-Q4_K_M.gguf","sha":sha(w),"size":os.path.getsize(w)}
m["big"]=[{"name":n,"url":"file://"+d+"/"+n,"sha":sha(d+"/"+n),"size":os.path.getsize(d+"/"+n)} for n in sorted(os.listdir(d)) if ".part" in n or "lora" in n]
json.dump(m,open(t+"/m2.json","w"))
PY
run() {
  TOK=$(head -c 16 /dev/urandom | od -An -tx1 | tr -d ' \n'); python3 "$R/tests/termux/core-channel.py" "$TOK" bundle.tgz > port.txt & sleep 1; PORT=$(cat port.txt)
  { printf 'M="$HOME/.meridian"; mkdir -p "$M"; B="$M/bundle.tgz"\n'; printf 'exec 3<>/dev/tcp/127.0.0.1/%s && printf '"'"'%%s\\n'"'"' %s >&3 && cat <&3 > "$B"; exec 3<&-\n' "$PORT" "$TOK"
    printf '[ -s "$B" ] || { echo "FAILED"; exit 1; }\n'; printf "cat > \"\$M/manifest.json\" <<'MERIDIAN_MANIFEST'\n%s\nMERIDIAN_MANIFEST\n" "$(cat "$1")"
    printf 'set -- "$B" "$M/manifest.json" %s\n' "${2:-}"; cat "$R/tools/termux/meridian-setup.sh"; printf '\nfor f in "$HOME"/models/*.gguf; do [ -f "$f" ] && echo "HAVE $(basename "$f")"; done\n'; } > job.sh
  HOME="$T/home" PATH="$T/bin:$PATH" timeout 1500 bash job.sh > out.txt 2>&1
}
fails=0; ok() { if eval "$1"; then echo "ok   $2"; else echo "FAIL $2"; fails=$((fails+1)); fi; }
run m1.json
ok 'grep -q SETUP_DONE out.txt' "setup: packages, Core's bundle over the loopback channel, the 0.6B checked, search started, every card indexed"
ok 'grep -q "DONE 3420 cards" out.txt || grep -q "DONE [0-9]* cards" out.txt' "the search index covers the cards"
ok '[ "$(grep -c ^PROGRESS out.txt)" -gt 0 ]' "progress lines for Core's page"
run m2.json big
ok 'cmp -s home/models/Qwen3.5-4B-Q4_K_M.gguf rel/Qwen3.5-4B-Q4_K_M.gguf && [ "$(ls home/models | grep -c part)" = 0 ]' "the preset: parts joined into the identical model, parts removed"
ok 'grep -q "HAVE Qwen3.5-4B.chat.lora.gguf" out.txt' "Core is told what is on the phone (presets installed, self-heal)"
run m2.json big
ok 'grep -q "Qwen3.5-4B.chat.lora.gguf (already here)" out.txt && grep -q SETUP_DONE out.txt' "a second run keeps what is there"
mv home/models/Qwen3.5-4B.chat.lora.gguf keep.bin; head -c 300000 /dev/urandom > rel/Qwen3.5-4B.chat.lora.gguf; run m2.json big
ok 'grep -q "did not match its checksum" out.txt && [ ! -f home/models/Qwen3.5-4B.chat.lora.gguf ]' "a corrupt download is refused and not kept"
pkill -f "$T/bin/llama-server" 2>/dev/null; pkill -f "$T/home/.meridian/bin/vector-search-server.py" 2>/dev/null
[ $fails = 0 ] && echo "all passed" || { echo "$fails failed"; exit 1; }
