# How Git staging and committing work
- **Question:** How does Git staging and committing work?
- **Also asked as:** git add . commits secrets; how does git staging work; git diff --staged
- **Answer:** Git separates the working directory, the staging area, and repository history, so you can group related edits into logical commits. Run `git status` to see modified/untracked files, `git diff` to inspect line-by-line edits, `git add path/to/file.md` (or `git add -p` for interactive hunk review) to stage specific files, then verify with `git status` and `git diff --staged`, and finally save the snapshot with `git commit -m "Add subnet mask card"`.
- **Problem:** You edited or created files in a Git repository and want to record a clean snapshot commit in history.
- **Steps:**
  1. Check which files are modified or untracked: `git status`.
  2. Inspect exact line-by-line edits before staging: `git diff`.
  3. Add specific files to the staging area (index): `git add path/to/file.md` (or `git add -p` to review hunks interactively).
  4. Verify staged changes with `git status` and `git diff --staged`.
  5. Save the permanent snapshot with a concise message: `git commit -m "Add subnet mask card"`.
- **Verify:** `git status` reports `nothing to commit, working tree clean` and `git log -n 1` shows your new commit.
- **Why it works:** Git separates the working directory (your live files), the staging area (the exact changes queued for the next snapshot), and the repository history (committed snapshots), letting you group related edits into logical commits.
- **How we know:** Not recorded in the card.
- **Kind:** method
- **Branch:** 5.2 Statistics, probability, and data science
- **Stop when:** `git status` reports `nothing to commit, working tree clean` and `git log -n 1` shows your new commit.
- **Common mistakes:** Running `git add .` blindly and accidentally committing temporary logs, API keys, or `.env` secrets.
- **Sources:** Git Documentation, `git-add(1)` and `git-commit(1)`, https://git-scm.com/docs/git-commit, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
