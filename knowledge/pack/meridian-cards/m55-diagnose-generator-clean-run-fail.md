# M55. Diagnose: generator bug — clean Python program did not run
- **Problem:** The case generator builds a clean program, but the Sandbox returns no result (exit null) and the case is skipped.
- **Symptoms:** "Last case skipped, going on: generator bug: the clean python program did not run (build, exit null): The Sandbox printed no result: exit 1". Counters show skipped cases.
- **Steps:**
  1. In meridian-gen.js make(), retry the clean exec once if the first run returns !ok or timedOut.
  2. If the retry also fails, throw the generator bug so the case is skipped cleanly.
  3. Check Termux runner load: a busy or crashed sandbox drops the frame and returns no result.
- **Why it works:** The Sandbox can be momentarily busy or drop the framed output. One retry absorbs the transient failure; a second failure is a real generator or runner problem.
- **Verify:** Clean-run failures drop; skipped cases no longer show "clean python program did not run" after the retry is in place.
- **Sources:** Meridian Diagnose screenshot 2026-11-26; meridian-gen.js; meridian-sandbox.js frame/parseRun.
- **Fixed by:** Diagnose generator retry
- **Used:** UNFILLED
