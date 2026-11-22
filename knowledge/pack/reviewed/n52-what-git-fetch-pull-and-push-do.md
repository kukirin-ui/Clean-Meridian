# What git fetch, pull, and push do
- **Question:** What do git fetch, pull, and push do?
- **Also asked as:** git fetch vs pull vs push; what does git pull do; git push not working
- **Answer:** `git fetch` downloads new commits, branches, and tags from a remote into your local remote-tracking branches (such as `origin/main`) without modifying your working files or local branches. `git pull` is a shortcut that runs `git fetch` followed immediately by `git merge` (or `git rebase` if configured) to integrate those remote commits into your current local branch. `git push` uploads your local committed snapshots to the remote branch so others can see them; uncommitted edits are never transferred by `push` or `pull`.
- **Problem:** How `git fetch`, `git pull`, and `git push` synchronize commits between your local repository and a remote such as `origin`.
- **Steps:**
  1. Run `git fetch origin` to download new commits, branches, and tags from the remote into your local remote-tracking branches (such as `origin/main`) without modifying your working files or local branches.
  2. Run `git log HEAD..origin/main` to inspect incoming changes before merging them with `git pull`.
  3. Run `git pull` to integrate those remote commits into your current local branch; it runs `git fetch` followed immediately by `git merge` (or `git rebase` if configured).
  4. Run `git push` to upload your local committed snapshots to the remote branch so others can see them.
  5. Do not run `git push` before committing staged files, and do not force-push (`git push --force`) to a shared branch and overwrite teammates' commits.
- **Verify:** Which command downloads remote updates without altering your current working directory? (`git fetch`)
- **Why it works:** `git fetch` downloads new commits, branches, and tags from a remote repository into your local remote-tracking branches (such as `origin/main`) without modifying your working files or local branches. `git pull` is a shortcut that runs `git fetch` followed immediately by `git merge` (or `git rebase` if configured) to integrate those remote commits into your current local branch. `git push` uploads your local committed snapshots to the remote branch so others can see them. Uncommitted edits are never transferred by `push` or `pull`.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.2 Statistics, probability, and data science
- **Example:** Running `git fetch origin` followed by `git log HEAD..origin/main` lets you inspect incoming changes before merging them with `git pull`.
- **Common mistakes:** Running `git push` before committing staged files, or force-pushing (`git push --force`) to a shared branch and overwriting teammates' commits.
- **Check yourself:** Which command downloads remote updates without altering your current working directory? (`git fetch`)
- **Sources:** Git Documentation, `git-fetch(1)`, `git-pull(1)`, and `git-push(1)`, https://git-scm.com/docs/git-pull, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
