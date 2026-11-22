# R19. Confirm llama.cpp actually offloaded layers to the GPU
- **Question:** How do I confirm llama.cpp actually offloaded layers to the GPU?
- **Also asked as:** llama.cpp not using GPU; confirm GPU layers offloaded; llama-bench -ngl 99 no speedup
- **Answer:** Check the load-time log for `offloaded N/N layers to GPU`; if it shows `0/N`, the flag did not take (wrong backend, missing GPU libs, or a CPU-only Termux package). A/B test `llama-bench -m model.gguf -ngl 0` vs `-ngl 99` — a clear tg128 jump confirms the GPU path. On Adreno prefer an OpenCL build (`-DGGML_OPENCL=ON`) with Q4_0 quants; on Samsung Xclipse (RDNA) prefer Vulkan.
- **Problem:** Passed `-ngl 99` (or built with OpenCL/Vulkan) but speed looks like CPU-only; build succeeds; tok/s barely changes vs `-ngl 0`.
- **Symptoms:** Build succeeds; tok/s barely changes vs `-ngl 0`.
- **Steps:**
  1. At load time, read the log for `offloaded N/N layers to GPU` (wording varies by backend).
  2. If it shows `0/N`, the flag did not take — wrong backend, missing GPU libs, or a CPU-only Termux package.
  3. A/B test: `llama-bench -m model.gguf -ngl 0` vs `-ngl 99`. A big jump confirms GPU path.
  4. On Adreno, prefer an OpenCL build (`-DGGML_OPENCL=ON`) and Q4_0 quants; on Samsung Xclipse (RDNA) prefer Vulkan.
- **Verify:** Log shows non-zero offloaded layers and tg128 rises clearly vs `-ngl 0`.
- **Why it works:** A successful compile can still run every layer on the CPU if the runtime never selected a GPU backend.
- **How we know:** Not recorded in the card.
- **Sources:** llama.cpp load logs; own Adreno/Xclipse guidance.
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2117273793408495692 ; https://x.com/termuxSolutions/status/2117266284031172988 ; https://x.com/termuxSolutions/status/2117250000791200233
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
