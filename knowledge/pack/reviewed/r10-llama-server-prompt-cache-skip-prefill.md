# R10. llama-server: don't pay prefill twice (prompt cache)
- **Question:** How do I make llama-server reuse the prompt cache and skip prefill on repeated prompts?
- **Also asked as:** llama-server prompt cache skip prefill; llama.cpp server prompt cache; llama-server cache_prompt
- **Answer:** Use llama-server with prompt caching enabled (cache_prompt is on by default; pass --cache-prompt). Keep the system prompt and tool block as a byte-identical prefix across turns so the shared KV cache is reused and only the new suffix is evaluated; verify with `timings.cache_n` vs `prompt_n` in the response (cache_n large, prompt_n small on turn 2). To survive restarts, use --slot-save-path plus POST /slots/{id}?action=save|restore.
- **Problem:** Long prompts on phones/Pi cost seconds before the first token (e.g. 4K ctx at 900 t/s = 4.5s). Every turn waits the same long time before generating.
- **Symptoms:** every turn waits the same long time before generating.
- **Steps:**
  1. use llama-server (cache_prompt is on by default; --cache-prompt)
  2. keep system prompt + tool block a byte-identical prefix
  3. check `timings.cache_n` vs `prompt_n` in the response
  4. to survive restarts, --slot-save-path + POST /slots/{id}?action=save|restore
- **Verify:** cache_n large, prompt_n small on turn 2.
- **Why it works:** the common prefix's KV cache is reused; only the new suffix is evaluated.
- **How we know:** Proven: Fixed by R (termuxSolutions X). Used: https://x.com/termuxSolutions/status/2118064747090153780 (reply to https://x.com/i2bhai8/status/2117998801814470846).
- **Sources:** https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
