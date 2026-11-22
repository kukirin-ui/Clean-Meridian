# K21. Method: find the first error in a build, not the last line
- **Problem:** The last line of a failed build is the build tool reporting the failure. The cause is the first error, often far above, and parallel jobs mix the lines.
- **Symptoms:** `make: *** [target] Error 1` or `ninja: build stopped` with nothing useful near it.
- **Steps:**
  1. Build again with one job and full output: `make -j1 V=1` or `ninja -j1 -v`.
  2. Show the first errors only: `... 2>&1 | grep -n -m 5 -iE "error|fatal"`.
  3. Fix that one and build again; the later errors often disappear with it.
- **Why it works:** Later errors are usually consequences of the first.
- **Verify:** The first error line names a file and a line number.
- **Tested:** used throughout a kernel build in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.3 Full-stack application engineering
