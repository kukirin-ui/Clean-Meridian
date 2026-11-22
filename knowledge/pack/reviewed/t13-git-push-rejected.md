# T13. git push rejected: the remote contains work you do not have
- **Problem:** `git push` is refused because the branch moved on the server.
- **Symptoms:** `Updates were rejected because the remote contains work that you do not have locally` / `non-fast-forward`.
- **Steps:**
  1. Get the remote work and put yours on top: `git pull --rebase`.
  2. If files conflict, fix them, `git add` them, then `git rebase --continue`.
  3. Push again: `git push`. Do not use `--force` on a shared branch.
- **Why it works:** a push may only fast-forward the remote branch; rebasing makes your commits follow the remote ones.
- **Verify:** `git status` says "Your branch is up to date" after the push.
- **Sources:** git-push(1), git-pull(1) `--rebase`; Parallel auto-fix rule.
- **Fixed by:** Meridian Family 2.4.3 (from Parallel's fix rules)
- **Used:** UNFILLED
- **Branch:** 5.9 Cybersecurity (defense-first, authorized offense)
