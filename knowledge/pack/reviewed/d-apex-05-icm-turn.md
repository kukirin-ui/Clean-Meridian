# D-APEX-05. Intent-Context-Method turn for the local model
- **Problem:** The model emits a fluent command or claim with no placement, no verify step, and no memory of the last turn.
- **Symptoms:** Invented flags, missing undo, repeated questions, no grade.
- **Steps:**
  1. Intent: restate outcome, name recipe IDs (this library’s CONTEXT route or an APEX ID), safety stop if blocked.
  2. Context: load valid `icm-state.json` only; inject one category CONTEXT plus one card, or mark state invalid.
  3. Method: follow that card’s Steps and Verify; if a flag is unknown, discover (`--help`, `pkg search`) instead of guessing.
  4. Write updated state (goal, facts with grade, next action).
- **Why it works:** Proven cards stay the source of fixes; the loop only forces use and verification.
- **Verify:** Reply contains Intent, the card name used, a verify step, and a state block. Vulkan/cmake questions do not invent `-D` flags.
- **Sources:** `recipes/CONTEXT.md` routing; APEX `ICM_POLICY.md` and `app/SYSTEM_PREFIX.txt`.
- **Fixed by:** APEX bridge draft (meta, not a device fix)
- **Used:** UNFILLED — promote to `_config/` only if Architect wants it as policy, not as a category fix
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
