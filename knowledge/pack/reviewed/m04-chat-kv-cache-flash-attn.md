# M04. Chat local model: "requires flash_attn" with a q8_0 or q4_0 KV cache
- **Question:** Why does llama-server say "requires flash_attn" when the KV cache is q8_0 or q4_0, and what does Chat do about it?
- **Also asked as:** llama-server requires flash_attn with q8_0 or q4_0 KV cache; quantized V cache needs flash attention; Chat started with the f16 KV cache
- **Answer:** A quantized KV cache (q8_0 or q4_0) needs flash attention. Chat starts such a model with `-fa on` by itself; if llama-server still answers "requires flash_attn", Chat starts it again with the f16 KV cache and says so. To keep the smaller cache, update llama.cpp in Termux or keep KV cache on f16 in Chat > menu > Tweaks > llama.cpp.
- **Problem:** llama-server refuses a quantized KV cache without flash attention, or the build cannot use flash attention with it.
- **Symptoms:** "requires flash_attn" in the server log; Chat notes "the quantized KV cache needs flash attention; turned it on" or "flash attention did not help; started with the f16 KV cache".
- **Steps:**
  1. Chat > menu > Tweaks > Models: tick the model (1, 2 or 3), then open the llama.cpp section; it shows KV cache and Flash attention for that model.
  2. With KV cache q8_0 or q4_0, leave Flash attention on Auto or On: Chat adds `-fa on` for a quantized cache in any case.
  3. If Chat reports it started with the f16 KV cache, the llama.cpp build or GPU path does not accept flash attention here: update it (`pkg upgrade llama-cpp`) or set KV cache to f16.
- **Verify:** The model loads, a "Hi" gets an answer, and the start note no longer mentions the f16 fallback.
- **Why it works:** llama.cpp supports a quantized V cache only with flash attention enabled; Chat's start script turns it on and falls back to f16 when the server still refuses.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (apps/chat/web/chat.js (start options, requires flash_attn retry); phone-page.js) on 2026-11-22. Not run on a phone for this check.
- **Sources:** apps/chat/web/chat.js (model start options and the requires flash_attn retry); apps/chat/web/phone-page.js (Tweaks > llama.cpp).
- **Fixed by:** Meridian Family 2.4.3 build notes
- **Used:** UNFILLED
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
