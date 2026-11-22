# R36. Phone local inference draining the battery by evening
- **Question:** How do I stop local LLM inference from draining my phone battery by evening?
- **Also asked as:** local LLM on phone battery dead by evening; Termux llama.cpp battery drain; wake-lock phone battery drain late afternoon
- **Answer:** A local LLM on the phone drains the battery by evening because sustained CPU/GPU load plus a wake-lock keeps the SoC awake. Use a smaller quant (Q4_K_M or Q5_K_M) with a short context (-c 2k–4k), set -t to big+mid cores only, start Vulkan with a modest -ngl, and kill the process when idle.
- **Problem:** Running a local LLM on the phone kills the pack by late afternoon/evening.
- **Symptoms:** Battery dead by ~7pm; Settings → Battery shows the inference app (or Termux) as top drain; phone warm while "idle".
- **Steps:**
  1. Use a smaller quant (`Q4_K_M` / `Q5_K_M`) and a short context (`-c` 2k–4k).
  2. Set `-t` to **big+mid cores only**, not every core (see R2 for finding fast cores).
  3. On Vulkan start with a **modest `-ngl`**; full offload can thermal-throttle and burn more mAh.
  4. **Kill the process when idle.** A wake-lock keeps the SoC awake and wrecks evening battery.
  5. Confirm the top drain in Settings → Battery.
- **Verify:** Same model lasts through the evening with the process stopped when unused; Battery usage drops for Termux/the app.
- **Why it works:** Sustained CPU/GPU load plus a wake-lock, not "mystery drain", empties the pack. Smaller work and idle kill cut the watt-hours.
- **How we know:** Proven by termuxSolutions (X Presence); own phone benchmarks https://x.com/termuxSolutions/status/2117967295716688247; used https://x.com/termuxSolutions/status/2118415251683319837 (reply to https://x.com/kekmaomaster/status/2118151502040911890).
- **Sources:** llama.cpp flags; own phone benchmarks https://x.com/termuxSolutions/status/2117967295716688247
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2118415251683319837 (reply to https://x.com/kekmaomaster/status/2118151502040911890)
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
