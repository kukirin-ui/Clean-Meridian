# T13. git push rejected: the remote contains work you do not have
- **Question:** How do I fix `git push` rejected: the remote contains work you do not have?
- **Also asked as:** git push rejected non-fast-forward; Updates were rejected because the remote contains work that you do not have locally; git pull --rebase conflict rebase --continue
- **Answer:** Run `git pull --rebase` to fetch the remote work and replay your commits on top of it; if conflicts appear, fix the files, run `git add` on them, then `git rebase --continue`, and push again with `git push`. Do not use `--force` on a shared branch.
- **Problem:** `git push` is refused because the branch moved on the server.
- **Symptoms:** `Updates were rejected because the remote contains work that you do not have locally` / `non-fast-forward`.
- **Steps:**
  1. Get the remote work and put yours on top: `git pull --rebase`.
  2. If files conflict, fix them, `git add` them, then `git rebase --continue`.
  3. Push again: `git push`. Do not use `--force` on a shared branch.
- **Verify:** `git status` says "Your branch is up to date" after the push.
- **Why it works:** A push may only fast-forward the remote branch; rebasing makes your commits follow the remote ones.
- **How we know:** Not recorded in the card.
- **Sources:** git-push(1), git-pull(1) `--rebase`; Parallel auto-fix rule.
- **Fixed by:** Meridian Family 2.4.3 (from Parallel's fix rules)
- **Used:** UNFILLED
- **Branch:** 5.9 Cybersecurity (defense-first, authorized offense)
