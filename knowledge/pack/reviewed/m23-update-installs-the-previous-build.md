# M23. The update installs the previous build, not the one just pushed
- **Question:** Why does the Meridian update install the previous build instead of the one just pushed?
- **Also asked as:** gh run list shows wrong build after git push; update installs previous build instead of new commit; Termux Meridian update signs old apps
- **Answer:** GitHub has not registered the new build yet right after `git push`, so the newest build is still the previous commit's build. Find the build tied to your commit with `gh run list --workflow build --branch main --limit 10 --json databaseId,headSha`, pick the entry whose `headSha` equals `git rev-parse HEAD`, wait for it with `gh run watch RUN_ID --exit-status` (about 8 minutes), then download it with `gh run download RUN_ID --name meridian-unsigned` and run `sh tools/update.sh` to sign and install.
- **Problem:** Right after `git push`, GitHub has not registered the new build yet, so "the newest build" is still the one from the commit before. A script that takes the newest build signs and installs old apps.
- **Symptoms:** The update finishes in seconds instead of minutes; the apps look the same as before; `git log` shows the new commit but the screens are old.
- **Steps:**
  1. Find the build that belongs to your commit, not the newest one: `gh run list --workflow build --branch main --limit 10 --json databaseId,headSha`. Take the entry whose `headSha` equals `git rev-parse HEAD`.
  2. Wait for that build: `gh run watch RUN_ID --exit-status` (about 8 minutes).
  3. Download that build's files: `gh run download RUN_ID --name meridian-unsigned`.
  4. Sign and install. `sh tools/update.sh` does all of this from version 2.5.1 (commit 7773cf4) on.
- **Verify:** The update says "Looking for the build of commit ..." and waits minutes, not seconds. After install, the screen that changed in that commit shows the change.
- **Why it works:** A build is tied to a commit. "Newest" is only the same thing once GitHub has created the new build, which takes a few seconds after the push.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (tools/update.sh) on 2026-11-22. Not run on a phone for this check.
- **Open:** The card says the corrected script is checked for syntax only, not that it was verified to install correctly. The card does not say what to do if `gh run list` returns no matching build.
- **Tested:** problem seen twice on a Galaxy S26, Termux, November 2026; the corrected script is checked for syntax only
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
