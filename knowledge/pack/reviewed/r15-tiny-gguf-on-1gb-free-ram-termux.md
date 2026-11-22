# R15. Tiny GGUF on ~1 GB free RAM (Termux)
- **Problem:** Only about 1 GB of free RAM (old phone, TV stick, or a busy daily driver) and you still want a local LLM.
- **Symptoms:** Larger GGUFs get killed by the LMK; Android starts reclaiming apps as soon as the model loads.
- **Steps:**
  1. Check headroom: `cat /proc/meminfo` → look at `MemAvailable`.
  2. `pkg install llama-cpp`
  3. Use a small model: SmolLM2-135M / SmolLM2-360M Q8 (~390 MB) or Qwen2.5-0.5B Q4_0 (~400–430 MB).
  4. Keep context tiny: `llama-cli -m model.gguf -c 512` (or `-c 256` if needed).
  5. Pause heavy apps (Jellyfin, browsers) while testing so the model gets the RAM.
- **Why it works:** Model weights plus the KV cache must fit under MemAvailable. Short context keeps the KV cache small.
- **Verify:** The process stays alive through a short prompt; `llama-bench` completes without signal 9.
- **Sources:** own measured guidance; llama.cpp CLI flags.
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2117274148301160620 ; https://x.com/termuxSolutions/status/2117419214197997920 ; https://x.com/termuxSolutions/status/2117544823628693821
- **Branch:** 5.6 Termux and Android Linux
