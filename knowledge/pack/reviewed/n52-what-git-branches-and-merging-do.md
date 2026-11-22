# What Git branches and merging do
- **Question:** What is a Git branch and how does merging work?
- **Answer:** A Git branch is a lightweight movable pointer to a specific commit; creating one lets you build a new feature or edit cards safely without destabilizing `main`, and merging (`git merge feature-branch`) integrates the commits from `feature-branch` into your currently checked-out branch, either by moving the pointer forward (fast-forward merge) when no divergent commits exist or by creating a new merge commit combining both histories.
- **Problem:** What a Git branch is and how merging combines parallel lines of work.
- **Steps:**
  1. Running `git switch -c cards` creates and switches to a `cards` branch
  2. Once tested, switching back to `main` and running `git merge cards` brings those commits into `main`
- **Verify:** Does creating a new Git branch copy your entire project folder on disk? (No, it creates a 41-byte pointer file referencing a commit hash)
- **Why it works:** A Git branch is a lightweight movable pointer to a specific commit, so commits on it advance the pointer while `main` stays untouched; merging integrates the commits from `feature-branch` into the currently checked-out branch, either by moving the pointer forward (fast-forward merge) when no divergent commits exist or by creating a new merge commit combining both histories.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.2 Statistics, probability, and data science
- **Example:** Running `git switch -c cards` creates and switches to a `cards` branch; once tested, switching back to `main` and running `git merge cards` brings those commits into `main`.
- **Common mistakes:** Making new commits while in a "detached HEAD" state without creating a branch first, making those commits harder to find later.
- **Check yourself:** Does creating a new Git branch copy your entire project folder on disk? (No, it creates a 41-byte pointer file referencing a commit hash)
- **Sources:** Chacon, S. and Straub, B., "Pro Git", 2nd ed., Chapter 3.1–3.2, https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell, 2014.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
