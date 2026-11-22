# T10. git commit: Please tell me who you are
- **Problem:** git refuses to commit because no author is set.
- **Symptoms:** `Please tell me who you are.` with `git config --global user.email` hints.
- **Steps:**
  1. Set your name: `git config --global user.name "Your Name"`.
  2. Set your email (the one your Git host knows): `git config --global user.email "you@example.com"`.
  3. Commit again.
- **Why it works:** every commit records an author; git will not invent one.
- **Verify:** `git config --global --get user.email` prints your address and `git commit` succeeds.
- **Sources:** git-config(1) documentation; Parallel auto-fix rule.
- **Fixed by:** Meridian Family 2.4.3 (from Parallel's fix rules)
- **Used:** UNFILLED
- **Branch:** 5.1 Computer and information sciences
