# M04. Chat local model: "requires flash_attn" with a q8_0 or q4_0 KV cache
- **Problem:** llama-server refuses to start or falls back when the KV cache type is quantized.
- **Symptoms:** Log line about the quantized V cache needing flash attention; model never loads.
- **Steps:**
  1. Chat > Menu > Models > Local models > Settings for this model.
  2. With KV cache q8_0 or q4_0, set Flash attention to On.
  3. If the server still refuses, set the KV cache to f16 and load again.
- **Why it works:** llama.cpp only supports a quantized V cache with flash attention enabled.
- **Verify:** The model card shows LOADED and a "Hi" gets an answer.
- **Sources:** llama.cpp server log message; Meridian Family README 2.3.6.
- **Fixed by:** Meridian Family 2.4.3 build notes
- **Used:** UNFILLED
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
