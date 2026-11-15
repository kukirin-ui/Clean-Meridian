# How to undo changes safely in Git
- **Kind:** method
- **Branch:** 5.2 Git and version control
- **Problem:** You need to discard uncommitted edits, unstage a file, or undo a pushed commit without losing work unintentionally.
- **Steps:**
  1. **Unstage a file** while keeping your edits on disk: `git restore --staged filename`.
  2. **Discard uncommitted edits** in a working file back to the last commit (irreversible for unsaved edits): `git restore filename`.
  3. **Undo an already-pushed commit safely** by creating a new inverse commit: `git revert <commit-hash>`.
  4. **Undo a local unpushed commit** while keeping the edits staged: `git reset --soft HEAD~1`.
- **Why it works:** `git revert` appends a new commit that reverses an earlier commit without rewriting shared history, whereas `git restore` and `git reset` adjust local working/index pointers.
- **Stop when:** `git status` and `git log` show your repository in the expected clean state.
- **Common mistakes:** Running `git reset --hard` when you have uncommitted work you wanted to keep—`--hard` permanently overwrites tracked working files.
- **Sources:** Git Documentation, `git-restore(1)` and `git-revert(1)`, https://git-scm.com/docs/git-revert, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
- **Area:** coding
