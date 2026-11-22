# How to ignore files with .gitignore
- **Question:** How do I ignore files with .gitignore?
- **Also asked as:** how to ignore files in git; gitignore not working; stop git from tracking files
- **Answer:** Create or open a `.gitignore` file in the root of your repository and add one pattern per line (for example `.env`, `__pycache__/`, `*.log`, `.venv/`, or `.DS_Store`). Run `git status` to verify that matching untracked files disappear; if a file was already tracked before you added it to `.gitignore`, untrack it without deleting it from disk using `git rm --cached filename`, then commit `.gitignore` so every collaborator shares the same ignore rules.
- **Problem:** You want Git to ignore build outputs, virtual environments, OS thumbnails, or `.env` secret files so they do not clutter `git status` or get committed.
- **Steps:**
  1. Create or open a `.gitignore` file in the root of your repository.
  2. Add one pattern per line—for example `.env`, `__pycache__/`, `*.log`, `.venv/`, or `.DS_Store`.
  3. Save `.gitignore` and run `git status` to verify that matching untracked files disappear from the untracked list.
  4. If a file was *already* tracked by Git before you added it to `.gitignore`, untrack it without deleting it from disk: `git rm --cached filename`.
  5. Commit `.gitignore` so every collaborator shares the same ignore rules.
- **Verify:** `git status` no longer lists temporary or secret files as untracked.
- **Why it works:** Git checks `.gitignore` patterns against untracked paths before listing or staging them, though already-tracked files remain tracked until explicitly removed from the index.
- **How we know:** Not recorded in the card.
- **Open:** The card says Git checks `.gitignore` patterns against untracked paths before listing or staging them, but does not explain how to handle files already tracked beyond `git rm --cached filename`. The card warns that adding `.env` to `.gitignore` after it was already committed does not automatically remove it from history.
- **Kind:** method
- **Branch:** 5.2 Statistics, probability, and data science
- **Stop when:** `git status` no longer lists temporary or secret files as untracked.
- **Common mistakes:** Adding `.env` to `.gitignore` after it was already committed and assuming Git automatically removes it from history.
- **Sources:** Git Documentation, `gitignore(5)`, https://git-scm.com/docs/gitignore, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
