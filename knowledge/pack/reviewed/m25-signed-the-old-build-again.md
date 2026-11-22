# M25. Signing picks up an old build from Downloads
- **Question:** Why does signing pick up an old build from Downloads?
- **Also asked as:** meridian-unsigned old build signing; signing picks up old build from Downloads; update did not change apps signing output old date
- **Answer:** A leftover `meridian-unsigned` folder or zip in Downloads is found first by the signing script, so it signs the old apps again. Delete the old download with `rm -rf ~/storage/downloads/meridian-unsigned ~/storage/downloads/meridian-unsigned*.zip`, then sign straight from GitHub with `sh tools/sign-all.sh --gh` so no local copy is involved.
- **Problem:** An earlier `meridian-unsigned` folder or zip is still in Downloads. The signing script finds it first and signs the old apps again.
- **Symptoms:** After "update" the apps did not change; the signing output shows files with an old date.
- **Steps:**
  1. Delete the old download: `rm -rf ~/storage/downloads/meridian-unsigned ~/storage/downloads/meridian-unsigned*.zip`.
  2. Sign straight from GitHub so no local copy is involved: `sh tools/sign-all.sh --gh`.
- **Verify:** `ls -l ~/storage/downloads/Meridian-*/` shows files with the current time.
- **Why it works:** The script looks in Downloads before it asks GitHub, so a leftover wins over the new build.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (tools/sign-all.sh (search order)) on 2026-11-22. Not run on a phone for this check.
- **Tested:** confirmed on a Galaxy S26, Termux, November 2026
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
