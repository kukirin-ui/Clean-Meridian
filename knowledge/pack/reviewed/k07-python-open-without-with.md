# K07. Python: a file opened without "with" may stay open
- **Problem:** If an error happens between `open()` and `close()`, the close never runs and the file stays open.
- **Symptoms:** `ResourceWarning: unclosed file`; "Too many open files" in a long-running program; data missing from a file.
- **Steps:**
  1. Use `with open(path) as f:` and do the work inside the block.
- **Why it works:** `with` closes the file when the block ends, also when it ends with an error.
- **Verify:** Run with `python -W error script.py`: no ResourceWarning.
- **Tested:** recognised by the code check in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.1 Computer and information sciences
