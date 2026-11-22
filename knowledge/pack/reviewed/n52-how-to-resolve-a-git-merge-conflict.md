# How to resolve a Git merge conflict
- **Question:** How do I resolve a Git merge conflict?
- **Also asked as:** git merge conflict how to fix; CONFLICT (content): Merge conflict in ...; resolve merge conflict markers
- **Answer:** A `git merge` or `git pull` stopped with `CONFLICT (content): Merge conflict in ...` because two branches edited the same lines. Run `git status` to list every file marked under `Unmerged paths`, open each conflicted file and remove all conflict markers (`<<<<<<< HEAD`, `=======`, `>>>>>>> branch-name`), keeping only the exact final text you want, then stage each resolved file with `git add filename` and complete the merge with `git commit`. You can abort and return to pre-merge state anytime with `git merge --abort`.
- **Problem:** A `git merge` or `git pull` stopped with `CONFLICT (content): Merge conflict in ...` because two branches edited the same lines.
- **Symptoms:** CONFLICT (content): Merge conflict in ...
- **Steps:**
  1. Run `git status` to list every file marked under `Unmerged paths`.
  2. Open each conflicted file and find the conflict markers: `<<<<<<< HEAD` (your current branch), `=======` (divider), and `>>>>>>> branch-name` (incoming changes).
  3. Edit the file so only the exact final text you want remains, deleting all `<<<<<<<`, `=======`, and `>>>>>>>` marker lines.
  4. Stage each resolved file with `git add filename`.
  5. Complete the merge with `git commit` (or abort and return to pre-merge state anytime with `git merge --abort`).
- **Verify:** `git status` shows zero unmerged paths and the merge commit is recorded.
- **Why it works:** Git pauses whenever two branches modify overlapping lines because it cannot guess which version preserves your intent.
- **How we know:** Not recorded in the card.
- **Kind:** method
- **Branch:** 5.2 Statistics, probability, and data science
- **Stop when:** `git status` shows zero unmerged paths and the merge commit is recorded.
- **Common mistakes:** Committing a file that still contains leftover `<<<<<<<` or `>>>>>>>` markers, which breaks code or Markdown formatting.
- **Sources:** Chacon, S. and Straub, B., "Pro Git", 2nd ed., Chapter 3.2, https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging, 2014.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
