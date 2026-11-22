# M32. Is the new version really installed?
- **Question:** Is the new version really installed?
- **Also asked as:** which commit is installed on my phone; is the new version really installed; git log shows wrong commit after update
- **Answer:** The version number alone cannot tell which commit is installed, because all builds carry the same version number. Check the commit you built from with `cd ~/meridian && git log --oneline -1` in Termux, and confirm `gh run list --limit 1` shows that commit's title as completed before you sign. The only proof of an installed build is the behaviour it brought, so open the screen that the commit changed and look for the change, keeping one visible marker per update in mind (a new button, a new header).
- **Problem:** All builds carry the same version number, so the number does not tell which commit is on the phone. After an update it is unclear whether the apps changed.
- **Symptoms:** After an update it is unclear whether the apps changed.
- **Steps:**
  1. In Termux: `cd ~/meridian && git log --oneline -1` shows the commit you built from.
  2. `gh run list --limit 1` must show that commit's title as completed before you sign.
  3. Open the screen that the commit changed and look for the change. Keep one visible marker per update in mind (a new button, a new header).
- **Verify:** The marker of the newest commit is on the screen.
- **Why it works:** The only proof of an installed build is the behaviour it brought.
- **How we know:** Tested: confirmed on a Galaxy S26, Termux, November 2026
- **Tested:** confirmed on a Galaxy S26, Termux, November 2026
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
