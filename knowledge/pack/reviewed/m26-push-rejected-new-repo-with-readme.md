# M26. First push to a new GitHub repository is rejected
- **Problem:** The repository was created on GitHub with a README, so it already has a commit that your local history does not contain.
- **Symptoms:** `! [rejected] main -> main (fetch first)` or `(non-fast-forward)` on the very first push.
- **Steps:**
  1. If the only thing on GitHub is the generated README, replace it: `git push --force origin main`.
  2. If GitHub holds anything you want to keep, join the histories instead: `git pull origin main --allow-unrelated-histories --no-edit`, then `git push`.
  3. Next time create the repository empty (no README, no licence, no .gitignore).
- **Why it works:** Git refuses a push that would drop commits on the server. A generated README is such a commit.
- **Verify:** `git status -sb` shows `## main...origin/main` with nothing ahead or behind.
- **Tested:** confirmed on a Galaxy S26, Termux, November 2026 (force push to a repository holding only its README)
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
