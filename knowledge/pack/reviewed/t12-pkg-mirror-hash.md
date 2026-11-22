# T12. pkg update: Hash Sum mismatch, failed to fetch, or no Release file
- **Question:** How do I fix Hash Sum mismatch, failed to fetch, or no Release file when running pkg update in Termux?
- **Also asked as:** Hash Sum mismatch on pkg update; E: Failed to fetch; The repository does not have a Release file
- **Answer:** The Termux package mirror is out of sync, down, or blocked, causing Hash Sum mismatch, failed to fetch, or missing Release file errors. Run `termux-change-repo` to pick another mirror (a mirror group or "All mirrors"), then clear old lists with `rm -rf $PREFIX/var/lib/apt/lists/*`, and finally run `pkg update -y`.
- **Problem:** Termux's package mirror is out of sync, down, or blocked.
- **Symptoms:** Hash Sum mismatch, E: Failed to fetch, The repository ... does not have a Release file, Clearsigned file isn't valid
- **Steps:**
  1. Pick another mirror: `termux-change-repo` (choose a mirror group, or "All mirrors").
  2. Clear old lists: `rm -rf $PREFIX/var/lib/apt/lists/*`.
  3. Then `pkg update -y`.
- **Verify:** `pkg update` ends without `E:` lines.
- **Why it works:** Mirrors sync at different times; a half-synced mirror serves index and packages that do not match.
- **How we know:** Fixed by: Meridian Family 2.4.3 (from Parallel's fix rules); Used: UNFILLED
- **Sources:** Termux wiki, Package management (termux-change-repo); Parallel auto-fix rules (hash mismatch, dead mirror, repo label change).
- **Fixed by:** Meridian Family 2.4.3 (from Parallel's fix rules)
- **Used:** UNFILLED
- **Branch:** 5.5 Windows configuration and administration
