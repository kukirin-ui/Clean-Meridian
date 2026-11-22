# K22. Method: every automatic check needs a time limit
- **Question:** How do I stop a hanging check or diagnostic from freezing my phone or stopping everything?
- **Also asked as:** how to stop a hanging check; timeout command Termux; diagnostic freezes phone fix
- **Answer:** A check that hangs stops everything, so wrap each step with `timeout 5 COMMAND` and keep a limit for the whole run, skipping what is left when it is reached; record a timed-out step as "unknown", never as passed or failed.
- **Problem:** A check that hangs stops everything after it, and a diagnostic that freezes the phone is worse than the problem.
- **Symptoms:** A script stops at one step for ever.
- **Steps:**
  1. Wrap each step: `timeout 5 COMMAND`.
  2. Keep a limit for the whole run too, and skip what is left when it is reached.
  3. Record a timed-out step as "unknown", never as passed or failed.
- **Verify:** A step that sleeps for 30 seconds is cut off and reported as timed out.
- **Why it works:** A bounded check always returns, so the result is always complete.
- **How we know:** Tested: tested in the build workspace only (automated tests), not yet on a phone.
- **Open:** The card says a whole-run limit should be kept and remaining steps skipped, but gives no command or value for it. Tested only in the build workspace (automated tests), not yet on a phone.
- **Tested:** tested in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.5 Windows configuration and administration
