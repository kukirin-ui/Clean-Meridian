# T28. A mixture-of-experts model: GPU for attention, CPU for the experts
- **Problem:** A large MoE model does not fit on the phone GPU. Its expert layers can stay on the CPU, read from storage on demand, while the rest runs on the GPU.
- **Symptoms:** With `-ngl 99` the model fails to load or is slower than CPU only.
- **Steps:**
  1. Try the split: `-ngl 99 -ot "exps=CPU"`.
  2. If that flag is not known to your build: `--n-cpu-moe 24`.
  3. Compare against CPU only (`-ngl 0`) with the same `-p 128 -n 64`.
- **Why it works:** Only a few experts are used per token, so keeping them in mapped memory costs little, while attention gains from the GPU.
- **Verify:** The run loads, and the `tg64` number is higher than with `-ngl 0`.
- **Tested:** commands given for a Galaxy S26, Termux, November 2026; the result on that phone was not reported back, so this is not confirmed
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
