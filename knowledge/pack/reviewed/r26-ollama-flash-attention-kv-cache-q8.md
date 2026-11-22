# R26. Stop Ollama OOM on long context (Flash Attention + q8 KV)
- **Question:** How do I stop Ollama from OOMing on long context using Flash Attention and q8 KV cache?
- **Also asked as:** Ollama OOM on long context; flash attention not enabled in Ollama; KV cache too large Ollama
- **Answer:** Set OLLAMA_FLASH_ATTENTION=1 and OLLAMA_KV_CACHE_TYPE=q8_0, cap OLLAMA_CONTEXT_LENGTH to what you need, then restart ollama serve and confirm the log shows flash attention on. If the process still spills to CPU, pick a smaller model/quant.
- **Problem:** A model that fits in VRAM still OOMs once context grows (e.g. 32B Q4 on a 24 GB card).
- **Symptoms:** Ollama kills the run or the process; free VRAM looks fine at load time.
- **Steps:**
  1. Set `OLLAMA_FLASH_ATTENTION=1`.
  2. Set `OLLAMA_KV_CACHE_TYPE=q8_0` (roughly halves KV vs f16).
  3. Cap `OLLAMA_CONTEXT_LENGTH` to what you need.
  4. Restart `ollama serve` and confirm the log shows flash attention on. Without FA it can quietly fall back to f16.
  5. After load, run `ollama ps` — the PROCESSOR column shows GPU vs CPU spill. If you see a CPU split, pick a smaller model/quant.
- **Verify:** A long prompt that previously OOMed completes; server log shows FA enabled.
- **Why it works:** KV cache scales with context length. Quantizing it and enabling FA frees VRAM for the weights that already fit.
- **How we know:** Proven; Fixed by termuxSolutions (X Presence); Used: https://x.com/termuxSolutions/status/2116511254105981430 ; https://x.com/termuxSolutions/status/2117018696124096749 ; https://x.com/termuxSolutions/status/2111060511932531192
- **Open:** The card says to confirm FA in the server log, but does not give the exact log line or command to grep for it.
- **Sources:** Ollama FAQ / env docs; XDA write-ups on FA + KV cache.
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2116511254105981430 ; https://x.com/termuxSolutions/status/2117018696124096749 ; https://x.com/termuxSolutions/status/2111060511932531192
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
