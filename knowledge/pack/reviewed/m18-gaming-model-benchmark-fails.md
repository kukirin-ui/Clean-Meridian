# M18. Chat's model speed test (llama-bench) is not installed, does not start or shows no GPU speed
- **Question:** How do I fix Chat's model speed test not starting or showing no GPU speed?
- **Also asked as:** llama-bench is not installed; speed test shows CPU numbers for GPU; no models to test
- **Answer:** The speed test is in Chat > menu > Tweaks (it moved there from Gaming in 3.0.00) and runs `llama-bench` in Termux. Install it with `pkg install llama-cpp`, add a model with "Find models" in Tweaks > Models (or put a `.gguf` in `~/models`), pick the Vulkan driver first (card M07), keep Termux awake (card M09) and let the phone cool between runs.
- **Problem:** The speed test stops at once because llama-bench is not installed, finds no model, or reports the same speed with GPU and CPU.
- **Symptoms:** "llama-bench is not installed. In Termux: pkg install llama-cpp"; no models listed; the GPU run gives CPU numbers.
- **Steps:**
  1. In Termux: `pkg install llama-cpp`, then `command -v llama-bench` must print a path.
  2. Chat > menu > Tweaks > Models: tap "Find models", or put a `.gguf` file in `~/models`.
  3. For GPU speed pick the Vulkan driver first (card M07) and set the backend to GPU in Tweaks > llama.cpp.
  4. Keep Termux awake for the run (card M09); the test stops every llama-server first and models load again afterwards.
- **Verify:** The run shows writing and reading tokens per second, and the settings it ran with list GPU layers.
- **Why it works:** The speed test runs `llama-bench` in Termux with the model, backend and driver you chose; without the tool, a model or a working driver it has nothing to measure.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (apps/chat/web/chat.js (speed test, llama-bench); phone-page.js) on 2026-11-22. Not run on a phone for this check.
- **Sources:** apps/chat/web/chat.js (speed test); apps/chat/web/phone-page.js (Tweaks > Models); llama.cpp llama-bench --help.
- **Fixed by:** Meridian Family build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
