# M26. First push to a new GitHub repository is rejected
- **Question:** Why is my first git push to a new GitHub repository rejected with non-fast-forward?
- **Also asked as:** push rejected non-fast-forward new repo readme; git push --force origin main; git pull origin main --allow-unrelated-histories --no-edit
- **Answer:** Git rejects the push because GitHub's repository already contains a commit (the generated README) that your local history does not have, so the push would be non-fast-forward. If GitHub only has the README, run `git push --force origin main`; if GitHub has commits you want to keep, run `git pull origin main --allow-unrelated-histories --no-edit` then `git push`. Next time create the repository empty (no README, no licence, no .gitignore).
- **Problem:** The repository was created on GitHub with a README, so it already has a commit that your local history does not contain.
- **Symptoms:** ! [rejected] main -> main (fetch first) or (non-fast-forward) on the very first push.
- **Steps:**
  1. If the only thing on GitHub is the generated README, replace it: `git push --force origin main`.
  2. If GitHub holds anything you want to keep, join the histories instead: `git pull origin main --allow-unrelated-histories --no-edit`, then `git push`.
  3. Next time create the repository empty (no README, no licence, no .gitignore).
- **Verify:** `git status -sb` shows `## main...origin/main` with nothing ahead or behind.
- **Why it works:** Git refuses a push that would drop commits on the server. A generated README is such a commit.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (git behaviour (not app code)) on 2026-11-22. Not run on a phone for this check.
- **Tested:** confirmed on a Galaxy S26, Termux, November 2026 (force push to a repository holding only its README)
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
