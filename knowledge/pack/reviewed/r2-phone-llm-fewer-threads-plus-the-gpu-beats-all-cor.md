# R2. Phone LLM: fewer threads plus the GPU beats all cores
- **Problem:** local LLMs are slow on a phone even when you use every core.
- **Symptoms:** `-t <all cores>` gives low t/s, and the phone heats up.
- **Steps:**
  1. Build llama.cpp with Vulkan in Termux.
  2. Run `llama-bench -m model.gguf -ngl 99 -t 2`, then compare with `-ngl 0 -t <all>`.
  3. Try `-t 2..4` and keep the fastest.
  4. On CPU only: read `/sys/devices/system/cpu/cpu*/cpufreq/cpuinfo_max_freq`, set `-t` to the big+mid core count, or pin them with `-C`/`--cpu-mask`.
- **Proof:** a Galaxy S26 (Exynos 2600) running LFM2.5 1.2B Q8_0 gave 21.9 t/s with `-t 10` on the CPU, 29.9 t/s with `-t 8`, and 45–48 t/s with `-ngl 99 -t 2`.
- **Why it works:** big.LITTLE cores mean the slow cores hold back the fast ones, while the GPU does the heavy matrix maths.
- **Verify:** check the tg128 t/s in llama-bench.
- **Sources:** own benchmarks, https://x.com/termuxSolutions/status/2117967295716688247 ; llama.cpp server README (-C/--cpu-mask) https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md ; kernel cpufreq docs https://docs.kernel.org/admin-guide/pm/cpufreq.html
- **Fixed by:** R (termuxSolutions X, own benchmarks).
- **Used:** https://x.com/termuxSolutions/status/2118053413992751482 (reply to https://x.com/jonathans_blog/status/2118023232930353321) ; https://x.com/termuxSolutions/status/2118064611345797206 (reply to https://x.com/KasaneTeto11604/status/2118054578788905169) ; https://x.com/termuxSolutions/status/2117967295716688247 (original) ; https://x.com/termuxSolutions/status/2117437984509157866 (original thread) ; https://x.com/termuxSolutions/status/2118012040522674389 (S26 numbers) ; https://x.com/termuxSolutions/status/2117419764138246364 (llama-bench tip) ; https://x.com/termuxSolutions/status/2111058822907220055 ; https://x.com/termuxSolutions/status/2116949509762654689 ; https://x.com/termuxSolutions/status/2110053592547893529 ; https://x.com/termuxSolutions/status/2110148882940285137 ; https://x.com/termuxSolutions/status/2110173707238822015 ; https://x.com/termuxSolutions/status/2109916849252999630 ; https://x.com/termuxSolutions/status/2110021049832051016
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration

## XDA import evidence (2026-11-05)
- **Proof:** own measured result. Pinned three-thread Vulkan benchmark on Galaxy S26; the core mask is device-specific, not a universal mask.
- **Sources:** https://xdaforums.com/posts/90805281/
- **Used:** https://xdaforums.com/posts/90805281/
- **Fixed by:** termuxSolutions (XDA); existing source-review attribution above is retained.
- **Measured command:**
  ```sh
  cat /sys/devices/system/cpu/cpu*/cpufreq/cpuinfo_max_freq
  llama-bench -m "$MODEL" -t 3 -C 0x1C0 -ngl 40 -fa 0,1 -p 512 -n 128
  ```
  LFM2.5 1.2B Q8_0: about 932 prompt / 47 generation tok/s; CPU-only eight threads 535/29.9 and ten threads 289/21.9. These are combined CPU/GPU-setting comparisons, not an isolated causal test of affinity or a proof of power savings.
