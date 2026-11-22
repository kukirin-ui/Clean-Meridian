# M27. Moving commits to the phone without a PC: a git bundle
- **Question:** How do I move commits to my phone without a PC using a git bundle in Termux?
- **Also asked as:** how to move commits to phone without PC; git bundle pull in Termux; import .bundle file into repository
- **Answer:** Put the `.bundle` file in Downloads, then in the repository run `git pull ~/storage/downloads/NAME.bundle BRANCH` to import its commits, check them with `git log --oneline -3`, and push with `git push`.
- **Problem:** Work was done somewhere that cannot push to your repository, and there is no PC to copy files with; you receive one `.bundle` file and need its commits in your repository in Termux.
- **Symptoms:** You receive one `.bundle` file and need its commits in your repository in Termux.
- **Steps:**
  1. Put the bundle in Downloads.
  2. In the repository: `git pull ~/storage/downloads/NAME.bundle BRANCH`.
  3. Check what arrived: `git log --oneline -3`.
  4. `git push`.
- **Verify:** `git log --oneline -1` shows the commit you were told to expect.
- **Why it works:** A bundle is a repository in one file. It carries the commits and their history, so pulling from it is the same as pulling from a server, and git refuses it if your repository lacks the commit it starts from.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (git behaviour (not app code)) on 2026-11-22. Not run on a phone for this check.
- **Tested:** confirmed on a Galaxy S26, Termux, November 2026 (ten bundles pulled this way)
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
