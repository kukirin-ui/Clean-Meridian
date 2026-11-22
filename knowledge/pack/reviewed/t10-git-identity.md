# T10. git commit: Please tell me who you are
- **Question:** How do I fix git commit: Please tell me who you are?
- **Also asked as:** git commit: Please tell me who you are; git config user.email not set; git author not configured
- **Answer:** Git refuses to commit because no author is set. Run `git config --global user.name "Your Name"` and `git config --global user.email "you@example.com"`, then commit again.
- **Problem:** git refuses to commit because no author is set.
- **Symptoms:** `Please tell me who you are.` with `git config --global user.email` hints.
- **Steps:**
  1. Set your name: `git config --global user.name "Your Name"`.
  2. Set your email (the one your Git host knows): `git config --global user.email "you@example.com"`.
  3. Commit again.
- **Verify:** `git config --global --get user.email` prints your address and `git commit` succeeds.
- **Why it works:** every commit records an author; git will not invent one.
- **How we know:** Not recorded in the card.
- **Sources:** git-config(1) documentation; Parallel auto-fix rule.
- **Fixed by:** Meridian Family 2.4.3 (from Parallel's fix rules)
- **Used:** UNFILLED
- **Branch:** 5.1 Computer and information sciences
