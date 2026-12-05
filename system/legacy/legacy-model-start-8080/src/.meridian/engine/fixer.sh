#!/data/data/com.termux/files/usr/bin/sh
# written by Meridian Chat; Parallel runs it to wake this model
F='/data/data/com.termux/files/home/models/Qwen3.5-4B-Q4_K_M.gguf'
[ -f "$F" ] || { echo "MISSING $F"; exit 3; }
HD=$(head -c 64000000 "$F" 2>/dev/null | grep -a -o -E "nextn\.eh_proj|ffn_(gate|up)_exps" | sort -u | tr "\n" " "); case "$HD" in *nextn*) MTPN=1;; *) MTPN=0;; esac; case "$HD" in *_exps*) MOEN=1;; *) MOEN=0;; esac
TS=""; if command -v taskset >/dev/null 2>&1; then TS="taskset -c 6-9"; else echo "NOTE taskset is missing (pkg install util-linux); running on all cores"; fi
MMF=""
termux-wake-lock 2>/dev/null; for p in $(pgrep -x llama-server); do tr "\0" " " < /proc/$p/cmdline | grep -q -- "--port 8080 " && kill $p; done
sleep 1; mkdir -p ~/.meridian; L=~/.meridian/llama-server.log
set -f
UB=""; [ -f $HOME/.meridian/use_build ] && UB=$(cat $HOME/.meridian/use_build) && case "$UB" in ""|all|gpu) UB=yes;; *) UB="";; esac
[ "$UB" = yes ] && [ -x $HOME/.meridian/bin/llama-server ] && export PATH="$HOME/.meridian/bin:$PATH" LD_LIBRARY_PATH="$HOME/.meridian/bin${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
[ -s $HOME/.meridian/vk_icd ] && export VK_ICD_FILENAMES="$(cat $HOME/.meridian/vk_icd)"
[ -f $HOME/.meridian/env ] && . $HOME/.meridian/env
[ "$GGML_KLEIDIAI_SME" = 1 ] && unset GGML_KLEIDIAI_SME
PD=$HOME/.meridian/ports/8080; if [ -x $PD/bin/llama-server ]; then export PATH="$PD/bin:$PATH"; fi; [ -f $PD/env ] && . $PD/env
LORA=""; for A in '/data/data/com.termux/files/home/models/Qwen3.5-4B.chat.lora.gguf' '/data/data/com.termux/files/home/models/Qwen3.5-4B.code-sh.lora.gguf' '/data/data/com.termux/files/home/models/Qwen3.5-4B.fixer-shell.lora.gguf' '/data/data/com.termux/files/home/models/Qwen3.5-4B.worker-shell.lora.gguf'; do [ -f "$A" ] && LORA="${LORA:+$LORA,}$A" || echo "LORA_ABSENT $A"; done; LF=""; [ -n "$LORA" ] && LF="--lora-init-without-apply --lora $LORA"
NGL=35; BK=gpu; AUTO=0; THINK='-rea off'; THINK2='--reasoning-budget 0'; THINK3='--chat-template-kwargs {"enable_thinking":false}'; LMOLD=''; OPT="-np 1 -fa on -ctk q8_0 -ctv q8_0"
SPEC=""; SPECMIN=""; SPECOLD=""; SPECT=""; MD=""; DX=""; DR=''
[ "$MTPN" -gt 0 ] 2>/dev/null && SPECT=draft-mtp
SPECT="${SPECT:+$SPECT,}ngram-simple"
[ -n "$SPECT" ] && SPEC="--spec-type $SPECT $MD"; case "$SPECT" in *draft-*) SPEC="$SPEC --spec-draft-n-max 3";; esac
SPECMIN="$SPEC"; [ -n "$DX" ] && SPEC="$SPEC$DX"
MEM="--cache-ram 2048"
S="$HOME/.meridian/slots"; mkdir -p "$S"; MEM="$MEM --slot-save-path $S"; ls -1t "$S" 2>/dev/null | { T=0; while IFS= read -r f; do z=$(stat -c %s "$S/$f" 2>/dev/null || echo 0); T=$((T+z)); [ $T -gt 2147483648 ] && rm -f "$S/$f"; done; }
[ "$MOEN" -gt 0 ] 2>/dev/null && [ "$NGL" != 0 ] && { MEM="$MEM --cpu-moe"; echo "MOE experts in mapped memory (--cpu-moe)"; }
start() { setsid nohup $TS llama-server -m "$F" $MMF $LF -ngl $NGL -t 4 -c 8192 --jinja $THINK $OPT $SPEC $MEM --host 127.0.0.1 --port 8080 > $L 2>&1 < /dev/null & P=$!; }
zl() { N=$(echo "$LORA" | tr "," "\n" | grep -c .); J=""; k=0; while [ $k -lt $N ]; do J="${J:+$J,}{\"id\":$k,\"scale\":0}"; k=$((k+1)); done; curl -s -m 3 -X POST -H "Content-Type: application/json" -d "[$J]" http://127.0.0.1:8080/lora-adapters >/dev/null 2>&1; }
while :; do
  start; i=0
  while [ $i -lt 170 ]; do
    curl -s -m 2 http://127.0.0.1:8080/health 2>/dev/null | grep -q ok && { echo READY; [ -n "$LF" ] && zl; [ -n "$LF" ] && echo "LORA_IDS $(curl -s -m 3 http://127.0.0.1:8080/lora-adapters 2>/dev/null | tr -d "\n")"; echo "BACKEND $BK"; echo "SPEC ${SPECT:-off}"; echo "MTP $MTPN"; V=$(grep -m1 -i "matrix cores" $L | sed "s/.*matrix cores/matrix cores/"); [ -n "$V" ] && echo "VKINFO $V"; N=$(curl -s -m 3 http://127.0.0.1:8080/props 2>/dev/null | grep -o "n_ctx.:[0-9]*" | head -1 | grep -o "[0-9]*$"); [ -n "$N" ] && echo "NCTX $N"; exit 0; }
    kill -0 $P 2>/dev/null || break
    sleep 1; i=$((i+1))
  done
  [ $i -ge 170 ] && break
  BAD=$(grep -m1 -oE "invalid argument: [^ ]+|handling argument .[^ ]+" $L | grep -oE -- "-[-A-Za-z0-9]+" | tail -1); OWN=0; case " $THINK $OPT " in *" $BAD "*) [ -n "$BAD" ] && OWN=1;; esac; case "$BAD" in -lm|--load-mode) OWN=1;; esac
  if [ -n "$SPEC" ] && [ "$OWN" = 0 ] && grep -qiE "unknown argument|invalid argument|unrecognized|invalid value|error while handling argument|has been removed|speculative|draft|mtp|ngram" $L; then
    if [ -n "$SPECMIN" ] && [ "$SPEC" != "$SPECMIN" ] && [ "$SPEC" != "$SPECOLD" ]; then SPEC="$SPECMIN"; echo "NOTE this llama-server refused the draft model settings (-ngld, -td, -Cd, -ctkd, --spec-draft-p-min); started with the draft model on its defaults"
    elif [ -n "$SPECOLD" ] && [ "$SPEC" != "$SPECOLD" ]; then SPEC="$SPECOLD"; echo "NOTE this llama-server is older than the speculative options; used its draft-model flags"; else SPEC=""; SPECT=off; echo "NOTE speculative decoding did not start with this llama-server or model; started without it (newer llama.cpp: Tweaks, Build)"; fi
    continue
  fi
  if [ -n "$MEM" ] && [ "$OWN" = 0 ] && grep -qiE "unknown argument|invalid argument|unrecognized|error while handling argument|cache-ram|slot-save|cpu-moe" $L; then MEM=""; echo "NOTE this llama-server does not know the cache or disk options; started without them"; continue; fi
  if [ -n "$BAD" ]; then
    case " $THINK " in *" $BAD "*) if [ -n "$THINK2" ]; then echo "NOTE this llama-server does not know $BAD; thinking set with $THINK2"; THINK="$THINK2"; THINK2="$THINK3"; THINK3=""; else THINK=""; echo "NOTE this llama-server does not know $BAD; started without a thinking flag (each answer still has a token cap)"; fi; continue;; esac
    case "$BAD" in -lm|--load-mode) OPT=$(echo " $OPT " | sed -E "s/ -lm [a-z+]+ / $LMOLD /"); echo "NOTE this llama-server is older than --load-mode; used $LMOLD"; continue;; esac
    case " $OPT " in *" $BAD "*) OPT=$(echo " $OPT " | sed -E "s/ $BAD( [^- ][^ ]*)? / /; s/^ +| +$//g"); echo "NOTE this llama-server does not know $BAD; started without it (the other options stay)"; continue;; esac
  fi
  if [ -n "$LF" ]; then LF=""; echo "NOTE the adapters did not load (another base or a bad file); started without them"; continue; fi
  if grep -q "requires flash_attn" $L; then
    case "$OPT" in *"-fa on"*) OPT=$(echo "$OPT" | sed -E "s/-ct[kv] [a-z0-9_]+//g"); echo "NOTE flash attention did not help; started with the f16 KV cache";; *) OPT="$(echo "$OPT" | sed -E "s/-fa [a-z]+//") -fa on"; echo "NOTE the quantized KV cache needs flash attention; turned it on";; esac
    continue
  fi
  if grep -qiE "unknown argument|invalid argument|unrecognized|invalid value|error while handling argument|has been removed" $L; then
    if [ -n "$OPT" ]; then OPT=""; echo "NOTE this llama-server does not know some options; started without them"; continue; fi
  fi
  if [ "$AUTO" = 1 ] && [ "$NGL" != 0 ]; then NGL=0; BK=cpu; echo "NOTE GPU did not start this model; using CPU"; continue; fi
  break
done
echo FAIL; tail -12 $L; exit 1
