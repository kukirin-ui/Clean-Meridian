# T28. A mixture-of-experts model: GPU for attention, CPU for the experts
- **Question:** How do I run a mixture-of-experts model with attention on GPU and experts on CPU in Termux?
- **Also asked as:** MoE model doesn't fit on phone GPU, run experts on CPU; Termux llama.cpp -ngl 99 MoE expert layers CPU; mixture-of-experts model split attention GPU experts CPU Termux
- **Answer:** A large MoE model that does not fit on the phone GPU can keep its expert layers on the CPU while attention runs on the GPU. Try `-ngl 99 -ot "exps=CPU"`; if that flag is unknown to your build, use `--n-cpu-moe 24`. Compare against CPU only with `-ngl 0` using the same `-p 128 -n 64`; the run should load and the `tg64` number should be higher than with `-ngl 0`.
- **Problem:** A large MoE model does not fit on the phone GPU. Its expert layers can stay on the CPU, read from storage on demand, while the rest runs on the GPU.
- **Symptoms:** With `-ngl 99` the model fails to load or is slower than CPU only.
- **Steps:**
  1. Try the split: `-ngl 99 -ot "exps=CPU"`.
  2. If that flag is not known to your build: `--n-cpu-moe 24`.
  3. Compare against CPU only (`-ngl 0`) with the same `-p 128 -n 64`.
- **Verify:** The run loads, and the `tg64` number is higher than with `-ngl 0`.
- **Why it works:** Only a few experts are used per token, so keeping them in mapped memory costs little, while attention gains from the GPU.
- **How we know:** Tested: commands given for a Galaxy S26, Termux, November 2026; the result on that phone was not reported back, so this is not confirmed. Sources: Meridian Family build sessions, October to November 2026.
- **Open:** The card says the result on the Galaxy S26 was not reported back, so this is not confirmed. The card does not say which flag is known to which build, only that `-ot "exps=CPU"` may be unknown and `--n-cpu-moe 24` is the fallback.
- **Tested:** commands given for a Galaxy S26, Termux, November 2026; the result on that phone was not reported back, so this is not confirmed
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
