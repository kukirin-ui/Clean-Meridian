# M27. Moving commits to the phone without a PC: a git bundle
- **Problem:** Work was done somewhere that cannot push to your repository, and there is no PC to copy files with.
- **Symptoms:** You receive one `.bundle` file and need its commits in your repository in Termux.
- **Steps:**
  1. Put the bundle in Downloads.
  2. In the repository: `git pull ~/storage/downloads/NAME.bundle BRANCH`.
  3. Check what arrived: `git log --oneline -3`.
  4. `git push`.
- **Why it works:** A bundle is a repository in one file. It carries the commits and their history, so pulling from it is the same as pulling from a server, and git refuses it if your repository lacks the commit it starts from.
- **Verify:** `git log --oneline -1` shows the commit you were told to expect.
- **Tested:** confirmed on a Galaxy S26, Termux, November 2026 (ten bundles pulled this way)
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
