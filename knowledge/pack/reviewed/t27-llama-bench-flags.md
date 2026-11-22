# T27. llama-bench rejects -c or gives numbers that cannot be compared
- **Problem:** `llama-bench` is not `llama-cli`: it has no `-c`. The prompt and generation lengths are set with `-p` and `-n`, and the best thread count differs per chip.
- **Symptoms:** `error: invalid parameter` for `-c`; results that differ wildly from other people's.
- **Steps:**
  1. See what the build can use: `llama-bench --list-devices`.
  2. Use the common lengths so results compare: `-p 128 -n 64 -r 2`.
  3. Find the thread count on this chip, do not copy someone else's: `-t 3,4,6,8,10` (a comma list runs each).
  4. Compare CPU and GPU with the same model: `-ngl 0` and `-ngl 99`.
- **Why it works:** Tokens per second depend on prompt length, generation length and threads; only equal settings are comparable.
- **Verify:** The table has `pp128` and `tg64` columns, one row per thread count.
- **Tested:** run on a Galaxy S26, Termux, November 2026 (Vulkan device detected with --list-devices)
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
