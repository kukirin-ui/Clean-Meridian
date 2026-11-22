# K07. Python: a file opened without "with" may stay open
- **Question:** How do I fix a Python file that stays open after an error, causing ResourceWarning: unclosed file?
- **Also asked as:** python file stays open after exception; ResourceWarning unclosed file fix; how to close file properly python
- **Answer:** Use `with open(path) as f:` and do the work inside the block; the file is closed when the block ends, even if an error occurs. To check for unclosed files, run `python -W error script.py` and expect no `ResourceWarning: unclosed file`.
- **Problem:** If an error happens between `open()` and `close()`, the close never runs and the file stays open.
- **Symptoms:** ResourceWarning: unclosed file; "Too many open files" in a long-running program; data missing from a file.
- **Steps:**
  1. Use `with open(path) as f:` and do the work inside the block.
  2. Run with `python -W error script.py`: no ResourceWarning.
- **Verify:** Run with `python -W error script.py`: no ResourceWarning.
- **Why it works:** `with` closes the file when the block ends, also when it ends with an error.
- **How we know:** Tested: recognised by the code check in the build workspace only (automated tests), not yet on a phone
- **Open:** The card says the fix is recognised by the code check in the build workspace only (automated tests), not yet on a phone, so phone-specific behaviour is not verified.
- **Tested:** recognised by the code check in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.1 Computer and information sciences
