# K06. Python: IndexError from range(len(x) + 1)
- **Question:** How do I fix IndexError: list index out of range caused by range(len(x) + 1) in Python?
- **Also asked as:** IndexError list index out of range range(len(x) + 1); loop index out of range last iteration; range(len(x)+1) IndexError fix
- **Answer:** The loop is off by one: `range(len(x) + 1)` includes the index `len(x)`, which does not exist because a list of n items has indexes 0 to n-1. Use `range(len(x))`, or better, loop over the items with `for item in x:` or `for i, item in enumerate(x):`.
- **Problem:** `range(len(x) + 1)` reaches the index `len(x)`, which does not exist. Indexes run from 0 to `len(x) - 1`.
- **Symptoms:** IndexError: list index out of range on the last pass of the loop.
- **Steps:**
  1. Use `range(len(x))`.
  2. Better, loop over the items: `for item in x:` or `for i, item in enumerate(x):`.
  3. Verify: The loop runs to the end with no IndexError.
- **Verify:** The loop runs to the end with no IndexError.
- **Why it works:** A list of n items has indexes 0 to n-1.
- **How we know:** Tested: recognised by the code check in the build workspace only (automated tests), not yet on a phone
- **Tested:** recognised by the code check in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.1 Computer and information sciences
