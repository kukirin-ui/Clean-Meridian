# T30. A check "passed" because the tool never ran
- **Problem:** A script treats "no error lines in the output" as success. When the tool itself cannot start (missing file, wrong variable), there are no error lines either.
- **Symptoms:** Everything is green, yet the fault is still there; the tool's real output says "no input files" or "not found".
- **Steps:**
  1. Look at the exit code as well as the text: a non-zero exit with no findings means "could not run", not "passed".
  2. Print the first line of the tool's output next to the result.
  3. Test the check on input that must fail, and make sure it does.
- **Why it works:** Absence of a complaint is only evidence when the tool is known to have run.
- **Verify:** Break the input on purpose: the check reports a failure.
- **Tested:** bug made and fixed in the build workspace only (automated tests), not yet on a phone (the code check counted a compiler that got no file as a pass)
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
