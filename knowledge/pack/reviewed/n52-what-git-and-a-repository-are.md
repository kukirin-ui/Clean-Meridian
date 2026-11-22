# What Git and a repository are
- **Question:** What is Git, what is a Git repository, and how does Git differ from GitHub?
- **Also asked as:** What is a Git repository?; What does Git store?; What is the difference between Git and GitHub?
- **Answer:** Git is a distributed version control system that records snapshots of a project's files over time so you can inspect history, compare changes, and revert mistakes. A repository (repo) is a project folder containing a hidden `.git/` directory where Git stores every commit snapshot, branch pointer, and history log. GitHub (along with GitLab and Codeberg) is a remote web hosting service where you push and share Git repositories and collaborate via pull requests.
- **Problem:** What Git is, what a Git repository stores, and how it differs from GitHub.
- **Steps:**
  1. Run `git init` inside `~/AiOpen` to create `~/AiOpen/.git/`, turning that directory into a local Git repository.
- **Verify:** Where does Git store a repository's local commit history and branch metadata? (Inside the hidden `.git/` folder)
- **Why it works:** Git is distributed, so every clone on your computer or phone holds the complete project history locally and works offline; the hidden `.git/` folder is where commits, branch pointers, and the history log live.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.2 Statistics, probability, and data science
- **Example:** Running `git init` inside `~/AiOpen` creates `~/AiOpen/.git/`, turning that directory into a local Git repository.
- **Common mistakes:** Thinking Git and GitHub are the same thing, or deleting the hidden `.git/` folder and accidentally erasing the entire commit history.
- **Check yourself:** Where does Git store a repository's local commit history and branch metadata? (Inside the hidden `.git/` folder)
- **Sources:** Chacon, S. and Straub, B., "Pro Git", 2nd ed., Apress, Chapter 1.1–1.3, https://git-scm.com/book/en/v2/Getting-Started-What-is-Git%3F, 2014.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
