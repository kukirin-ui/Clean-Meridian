# R1. Big MoE model on a small GPU (llama.cpp)
- **Problem:** A 30B+ MoE model (for example a 35B-A3B) doesn't fit in VRAM, or it runs slowly.
- **Symptoms:** OOM with `-ngl 99`, or a very low t/s when you use partial `-ngl`.
- **Steps:**
  1. `llama-server -m model.gguf -ngl 99 --n-cpu-moe N`
  2. Start with a high N, then lower it until VRAM is nearly full.
- **Why it works:** attention and the dense weights stay on the GPU, and only the expert FFN weights of the first N layers go to the CPU.
- **Verify:** VRAM is near its limit with no OOM, and t/s goes up as N goes down.
- **Sources:** https://github.com/ggml-org/llama.cpp/pull/15077 , https://manpages.debian.org/unstable/llama.cpp-tools/llama-server.1.en.html
- **Used:** https://x.com/termuxSolutions/status/2118053026418065914
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
