# How Git staging and committing work
- **Kind:** method
- **Branch:** 5.2 Git and version control
- **Problem:** You edited or created files in a Git repository and want to record a clean snapshot commit in history.
- **Steps:**
  1. Check which files are modified or untracked: `git status`.
  2. Inspect exact line-by-line edits before staging: `git diff`.
  3. Add specific files to the staging area (index): `git add path/to/file.md` (or `git add -p` to review hunks interactively).
  4. Verify staged changes with `git status` and `git diff --staged`.
  5. Save the permanent snapshot with a concise message: `git commit -m "Add subnet mask card"`.
- **Why it works:** Git separates the **working directory** (your live files), the **staging area** (the exact changes queued for the next snapshot), and the **repository history** (committed snapshots), letting you group related edits into logical commits.
- **Stop when:** `git status` reports `nothing to commit, working tree clean` and `git log -n 1` shows your new commit.
- **Common mistakes:** Running `git add .` blindly and accidentally committing temporary logs, API keys, or `.env` secrets.
- **Sources:** Git Documentation, `git-add(1)` and `git-commit(1)`, https://git-scm.com/docs/git-commit, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
- **Area:** coding
