# K06. Python: IndexError from range(len(x) + 1)
- **Problem:** `range(len(x) + 1)` reaches the index `len(x)`, which does not exist. Indexes run from 0 to `len(x) - 1`.
- **Symptoms:** `IndexError: list index out of range` on the last pass of the loop.
- **Steps:**
  1. Use `range(len(x))`.
  2. Better, loop over the items: `for item in x:` or `for i, item in enumerate(x):`.
- **Why it works:** A list of n items has indexes 0 to n-1.
- **Verify:** The loop runs to the end with no IndexError.
- **Tested:** recognised by the code check in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.1 Computer and information sciences
