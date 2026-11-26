# M53. Diagnose: model returns only comments or reply is cut off
- **Problem:** The fixer model outputs comments only, or the reply ends inside a code block because of token/time limit.
- **Symptoms:** "Model returned only comments." "The model's reply was cut off inside its code block (its token or time limit ended it)." Seat 2 or 3. 4-minute case timeout.
- **Steps:**
  1. Detect comment-only or truncated replies before Sandbox: if the diff is empty or the code block is unclosed, discard and retry once with a shorter prompt.
  2. Cap the model output tokens and the case wall-clock (e.g. 90 s per seat) so a stuck model does not consume the whole case budget.
  3. On timeout, return the Reasoner check as the result instead of a partial edit.
- **Why it works:** Small models (0.8B–4B) often emit commentary or hit the limit. Early detection and a hard timeout keep the loop moving.
- **Verify:** Failed cases no longer end with "only comments" or "cut off" after the timeout guard is in place.
- **Sources:** Meridian Diagnose counters 2026-11-26; cases gen-python-25-1f-1x-416578319, 416290542.
- **Fixed by:** Diagnose reply filter and timeout
- **Used:** UNFILLED
