# R12. Small model, slow decode: the huge-vocab output layer
- **Problem:** a small model (e.g. Gemma 3, 262,144-token vocab) decodes slowly on a weak CPU such as a Raspberry Pi 4 (Cortex-A72).
- **Symptoms:** tokens/s stays low even though the model is tiny; changing sampling settings doesn't help.
- **Steps:**
  1. Know the cost: every generated token runs the output layer, a hidden_size x vocab_size matmul. With a 262K vocab that layer is a large part of a small model's weights and compute.
  2. Compare against a model with a smaller vocab (Qwen2.5 uses 151,936) at a similar size.
  3. Run `llama-bench -m <model>.gguf` (tg run) on both and keep the faster one for latency-critical steps.
- **Why it works:** output-layer work scales with vocab size; in Gemma 3 270M about 170M of the 270M parameters are embeddings because of the large vocab.
- **Verify:** tg t/s from llama-bench on the same device for both models.
- **Sources:** https://developers.googleblog.com/en/introducing-gemma-3-270m/ ; https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct/raw/main/config.json
- **Fixed by:** R (termuxSolutions X), corrected by Architect.
- **Used:** https://x.com/termuxSolutions/status/2118064875138408643 (reply to https://x.com/thefullnacho/status/2117687316097450465)
- **Note:** promoted from inbox/g_inbox.md on 2026-11-04 after Architect review.
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
