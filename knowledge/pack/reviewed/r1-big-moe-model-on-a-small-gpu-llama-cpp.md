# R1. Big MoE model on a small GPU (llama.cpp)
- **Question:** How do I run a big MoE model (e.g. 35B-A3B) on a small GPU with llama.cpp without OOM or slow t/s?
- **Also asked as:** llama.cpp MoE OOM; llama-server -ngl 99 out of memory; 35B-A3B slow on GPU
- **Answer:** A 30B+ MoE model (e.g. 35B-A3B) does not fit in VRAM or runs slowly. Keep attention and dense weights on the GPU and offload only the expert FFN weights of the first N layers to the CPU with `llama-server -m model.gguf -ngl 99 --n-cpu-moe N`, starting with a high N and lowering it until VRAM is nearly full.
- **Problem:** A 30B+ MoE model (for example a 35B-A3B) doesn't fit in VRAM, or it runs slowly.
- **Symptoms:** OOM with `-ngl 99`, or a very low t/s when you use partial `-ngl`.
- **Steps:**
  1. `llama-server -m model.gguf -ngl 99 --n-cpu-moe N`
  2. Start with a high N, then lower it until VRAM is nearly full.
- **Verify:** VRAM is near its limit with no OOM, and t/s goes up as N goes down.
- **Why it works:** Attention and the dense weights stay on the GPU, and only the expert FFN weights of the first N layers go to the CPU.
- **How we know:** Not recorded in the card.
- **Open:** The card does not give a specific value for N or a specific GPU/VRAM size, so the exact starting N is not determined by the card.
- **Sources:** https://github.com/ggml-org/llama.cpp/pull/15077 , https://manpages.debian.org/unstable/llama.cpp-tools/llama-server.1.en.html
- **Used:** https://x.com/termuxSolutions/status/2118053026418065914
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
