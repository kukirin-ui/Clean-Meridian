# T27. llama-bench rejects -c or gives numbers that cannot be compared
- **Question:** llama-bench rejects -c or gives numbers that cannot be compared?
- **Also asked as:** llama-bench -c error; llama-bench prompt length flag; llama-bench thread count different from llama-cli
- **Answer:** `llama-bench` has no `-c`; use `-p` for prompt length and `-n` for generation length, e.g. `-p 128 -n 64 -r 2`, and set threads with `-t 3,4,6,8,10` (a comma list runs each) after finding the thread count on this chip rather than copying someone else's. Compare CPU and GPU with the same model using `-ngl 0` and `-ngl 99`.
- **Problem:** `llama-bench` is not `llama-cli`: it has no `-c`. The prompt and generation lengths are set with `-p` and `-n`, and the best thread count differs per chip.
- **Symptoms:** `error: invalid parameter` for `-c`; results that differ wildly from other people's.
- **Steps:**
  1. See what the build can use: `llama-bench --list-devices`.
  2. Use the common lengths so results compare: `-p 128 -n 64 -r 2`.
  3. Find the thread count on this chip, do not copy someone else's: `-t 3,4,6,8,10` (a comma list runs each).
  4. Compare CPU and GPU with the same model: `-ngl 0` and `-ngl 99`.
- **Verify:** The table has `pp128` and `tg64` columns, one row per thread count.
- **Why it works:** Tokens per second depend on prompt length, generation length and threads; only equal settings are comparable.
- **How we know:** Tested on a Galaxy S26, Termux, November 2026 (Vulkan device detected with --list-devices).
- **Tested:** run on a Galaxy S26, Termux, November 2026 (Vulkan device detected with --list-devices)
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
