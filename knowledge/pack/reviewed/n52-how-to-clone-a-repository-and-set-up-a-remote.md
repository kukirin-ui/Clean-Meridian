# How to clone a repository and set up a remote
- **Question:** How do I clone a repository and set up a remote?
- **Also asked as:** clone a GitHub repo to my computer; connect local repo to GitHub remote; git remote add origin error
- **Answer:** Use `git clone git@github.com:user/repo.git` (SSH) or `git clone https://github.com/user/repo.git` (HTTPS) to download an existing remote repo, then `cd repo`. To connect an existing local repo to a new empty remote, run `git remote add origin git@github.com:user/repo.git`. Verify with `git remote -v`, then push with `git push -u origin main` to set upstream tracking.
- **Problem:** You want to copy an existing remote repository onto your machine or connect a local repository to GitHub.
- **Steps:**
  1. Run `git clone git@github.com:user/repo.git` (SSH) or `git clone https://github.com/user/repo.git` (HTTPS) and `cd repo`.
  2. Add the remote alias `origin` with `git remote add origin git@github.com:user/repo.git`.
  3. Verify configured remote URLs with `git remote -v`.
  4. Push your local branch and set upstream tracking: `git push -u origin main`.
- **Verify:** `git remote -v` lists `origin` for fetch and push, and `git push` succeeds.
- **Why it works:** `git clone` downloads the full `.git` history, checks out the default branch, and automatically registers `origin`; `-u` links your local branch to `origin/main` so future `git push` and `git pull` need no extra arguments.
- **How we know:** Not recorded in the card.
- **Kind:** method
- **Branch:** 5.2 Statistics, probability, and data science
- **Stop when:** `git remote -v` lists `origin` for fetch and push, and `git push` succeeds.
- **Common mistakes:** Adding a remote when `origin` already exists (use `git remote set-url origin <new-url>` to update an existing remote URL).
- **Sources:** Git Documentation, `git-clone(1)` and `git-remote(1)`, https://git-scm.com/docs/git-remote, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
