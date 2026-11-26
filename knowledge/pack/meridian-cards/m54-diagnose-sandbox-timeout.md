# M54. Diagnose: Sandbox timeout on long cases
- **Problem:** The Sandbox or a seat exceeds the case time budget and the case is abandoned.
- **Symptoms:** "the models' 4 minutes for this case ran out"; steps show skipped seats after timeout. Counters show failed with timeout notes.
- **Steps:**
  1. Set a per-seat timeout (e.g. 60–90 s) and a total case timeout.
  2. On seat timeout, skip to the next seat or to the Reasoner check; do not restart the same seat.
  3. Log the timeout as a distinct failure reason so it can be counted separately from logic failures.
- **Why it works:** A single slow model should not exhaust the case. Skipping and recording keeps the loop fair and the counters honest.
- **Verify:** Timeout failures are tagged and do not block later seats; case duration stays under the budget.
- **Sources:** Meridian Diagnose counters 2026-11-26; cases with "4 minutes for this case ran out".
- **Fixed by:** Diagnose timeout guard
- **Used:** UNFILLED
