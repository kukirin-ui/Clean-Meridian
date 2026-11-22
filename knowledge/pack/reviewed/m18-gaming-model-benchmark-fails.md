# M18. Gaming's AI model benchmark does not start or shows no GPU speed
- **Problem:** Gaming > AI model benchmark stops at once, finds no model, or reports the same speed with GPU and CPU.
- **Symptoms:** "llama-bench is not installed. In Termux: pkg install llama-cpp"; the Model list is empty; the GPU backend gives CPU numbers.
- **Steps:**
  1. In Termux: `pkg install llama-cpp`, then `command -v llama-bench` must print a path.
  2. Tap "Find models on this phone", or put a `.gguf` file in `~/models` (Chat's models are listed too).
  3. For the GPU backend pick the Vulkan driver first (card M07); KV q8_0 or q4_0 turn flash attention on by themselves.
  4. Keep Termux awake for the run (card M09) and let the phone cool between runs.
- **Why it works:** The benchmark runs `llama-bench` in Termux with the model, backend and driver you chose; without the tool, a model or a working driver it has nothing to measure.
- **Verify:** The run finishes with prompt and generation tokens per second, and the GPU run reports offloaded layers.
- **Sources:** Meridian Gaming 2.4 (g4) model benchmark; llama.cpp llama-bench --help.
- **Fixed by:** Meridian Family build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
