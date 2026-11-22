# T30. A check "passed" because the tool never ran
- **Question:** How do I know if my check really passed or just never ran the tool?
- **Also asked as:** check passed but tool didn't run; tool no input files not found; silent check failure exit code
- **Answer:** A check that reports success because there are no error lines is unreliable: if the tool never ran, there are also no error lines. Look at the exit code too — a non-zero exit with no findings means the tool could not run, not that it passed. Print the first line of the tool's output next to the result, and test the check on input that must fail so it reports a failure.
- **Problem:** A script treats 'no error lines in the output' as success. When the tool itself cannot start (missing file, wrong variable), there are no error lines either, so everything appears green while the fault remains.
- **Symptoms:** Everything is green, yet the fault is still there; the tool's real output says "no input files" or "not found".
- **Steps:**
  1. Look at the exit code as well as the text: a non-zero exit with no findings means "could not run", not "passed".
  2. Print the first line of the tool's output next to the result.
  3. Test the check on input that must fail, and make sure it does.
- **Verify:** Break the input on purpose: the check reports a failure.
- **Why it works:** Absence of a complaint is only evidence when the tool is known to have run.
- **How we know:** Tested: bug made and fixed in the build workspace only (automated tests), not yet on a phone (the code check counted a compiler that got no file as a pass).
- **Open:** The card says the check was only tested in the build workspace, not on a phone, so phone behavior is unverified.
- **Tested:** bug made and fixed in the build workspace only (automated tests), not yet on a phone (the code check counted a compiler that got no file as a pass)
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
