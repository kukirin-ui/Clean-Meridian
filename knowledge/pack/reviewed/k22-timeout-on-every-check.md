# K22. Method: every automatic check needs a time limit
- **Problem:** A check that hangs stops everything after it, and a diagnostic that freezes the phone is worse than the problem.
- **Symptoms:** A script stops at one step for ever.
- **Steps:**
  1. Wrap each step: `timeout 5 COMMAND`.
  2. Keep a limit for the whole run too, and skip what is left when it is reached.
  3. Record a timed-out step as "unknown", never as passed or failed.
- **Why it works:** A bounded check always returns, so the result is always complete.
- **Verify:** A step that sleeps for 30 seconds is cut off and reported as timed out.
- **Tested:** tested in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.5 Windows configuration and administration
