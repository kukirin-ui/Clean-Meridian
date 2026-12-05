D="/sdcard/Moj_prijatelj_&_ja/MeridianModels/Models"
mkdir -p "$D"; cd "$D" || exit 1
termux-wake-lock 2>/dev/null
get() {
  f=$(curl -sL "https://huggingface.co/api/models/$1" | grep -o '"rfilename":"[^"]*' | cut -d'"' -f4 | grep -i "$2\.gguf$" | grep -vi "UD-\|mmproj\|DFlash" | head -1)
  [ -z "$f" ] && { echo "NOT FOUND $1 $2"; return; }
  [ -f "$f" ] && { echo "HAVE $f"; return; }
  echo ">> $f"
  for i in $(seq 30); do curl -fL -C - --retry 20 --retry-delay 5 -o "$f.part" "https://huggingface.co/$1/resolve/main/$f" && { mv "$f.part" "$f"; echo "OK $f"; return; }; sleep 10; done
  echo "FAILED $f"
}
get LiquidAI/LFM2.5-1.2B-Instruct-GGUF Q8_0
get bartowski/MiniCPM5-2B-GGUF Q8_0
get IFM/K2-Horizon-3.7B-GGUF Q8_0
get IFM/K2-Horizon-7B-GGUF Q5_K_M
get nvidia/NVIDIA-Nemotron-3.5-Bolt-E4B-4GB Q4_K_M
termux-wake-unlock 2>/dev/null
echo ALL DONE
