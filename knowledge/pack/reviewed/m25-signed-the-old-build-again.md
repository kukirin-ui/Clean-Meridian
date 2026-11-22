# M25. Signing picks up an old build from Downloads
- **Problem:** An earlier `meridian-unsigned` folder or zip is still in Downloads. The signing script finds it first and signs the old apps again.
- **Symptoms:** After "update" the apps did not change; the signing output shows files with an old date.
- **Steps:**
  1. Delete the old download: `rm -rf ~/storage/downloads/meridian-unsigned ~/storage/downloads/meridian-unsigned*.zip`.
  2. Sign straight from GitHub so no local copy is involved: `sh tools/sign-all.sh --gh`.
- **Why it works:** The script looks in Downloads before it asks GitHub, so a leftover wins over the new build.
- **Verify:** `ls -l ~/storage/downloads/Meridian-*/` shows files with the current time.
- **Tested:** confirmed on a Galaxy S26, Termux, November 2026
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
