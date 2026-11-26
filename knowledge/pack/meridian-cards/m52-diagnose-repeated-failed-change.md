# M52. Diagnose: model repeats a change that already failed in Sandbox
- **Problem:** The fixer model proposes the same edit that the Sandbox already rejected.
- **Symptoms:** "The model repeated a change that already failed in the Sandbox; not run again." Seat 3 had the debugger's view. Counters show failed cases with "repeated a failed change".
- **Steps:**
  1. Before sending a candidate to the Sandbox, hash the proposed diff and check it against the case's failed-diff set.
  2. If the hash matches a previous failure, skip the model call and return the Reasoner check hint instead.
  3. Feed the Reasoner's top observation (file:line) into the next model prompt as a hard constraint.
- **Why it works:** Small models loop on the same bad edit. Blocking the exact diff forces a different attempt or an early exit.
- **Verify:** Failed cases no longer show "repeated a failed change" as the terminal step.
- **Sources:** Meridian Diagnose counters 2026-11-26; cases gen-python-25-1f-1x-417292093, 416640232, 400807489.
- **Fixed by:** Diagnose loop guard
- **Used:** UNFILLED
