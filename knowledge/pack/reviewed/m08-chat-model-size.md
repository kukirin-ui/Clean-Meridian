# M08. Chat shows the wrong size (B) for a local model
- **Question:** Why does Chat show the wrong size (B) for a local model, and how do I fix it?
- **Also asked as:** Chat shows wrong model size; 1.2B model treated as 4B; model size counted from the file size
- **Answer:** Chat takes the size from the GGUF file's size label first ("from the file"), else counts it from the tensor shapes ("counted from the file"), else estimates it from the file size and quant ("from the file size"). A wrong number usually means the file has no size label and the estimate is off: add the model again with "Find models" (Tweaks > Models) so the GGUF header is read.
- **Problem:** A model is routed to the wrong jobs because its size is wrong; a 1.2B model is treated as 4B.
- **Symptoms:** The model's size is wrong and its source reads "from the file size".
- **Steps:**
  1. Chat > menu > Tweaks > Models: each model shows its size and where it came from.
  2. If the source is "from the file size", remove the model and add it again with "Find models", so Chat reads the GGUF header.
  3. A file without `general.size_label` is counted from its tensor shapes; that count is close, not exact.
- **Verify:** The model shows the right B value and "(from the file)" or "(counted from the file)".
- **Why it works:** The GGUF header carries `general.size_label`; without it the size is counted from the shapes, and only without a header is it guessed from the file size.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (apps/chat/web/chat.js paramsFromMeta) on 2026-11-22. Not run on a phone for this check.
- **Sources:** apps/chat/web/chat.js (paramsFromMeta); GGUF specification (general.size_label).
- **Fixed by:** Meridian Family 2.4.3 build notes
- **Used:** UNFILLED
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
