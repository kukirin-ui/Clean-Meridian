# M08. Chat shows the wrong size (B) for a local model
- **Question:** Why does chat show the wrong size (B) for a local model?
- **Also asked as:** model size wrong in chat; GGUF size label missing; local model shows wrong B value
- **Answer:** A model is routed to the wrong jobs because its size is wrong. Re-add the model with "Find models on this phone" so the GGUF header is read; if the file has no size label, type the size in the model settings.
- **Problem:** A model is routed to the wrong jobs because its size is wrong. A 1.2B model is treated as 4B, or the card says "from the name" with a wrong number.
- **Symptoms:** A 1.2B model is treated as 4B, or the card says "from the name" with a wrong number.
- **Steps:**
  1. Chat > Menu > Models > Local models: the card says where the size came from (file, tensor count, file size).
  2. Re-add the model with "Find models on this phone" so the GGUF header is read.
  3. If the file has no size label, type the size in the model settings.
- **Verify:** The card shows the right B value and "(from the file)".
- **Why it works:** The GGUF header carries general.size_label; without it the size is counted from tensor shapes.
- **How we know:** Not recorded in the card.
- **Sources:** GGUF specification (general.size_label); Meridian Family README 2.4.2.
- **Fixed by:** Meridian Family 2.4.3 build notes
- **Used:** UNFILLED
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
