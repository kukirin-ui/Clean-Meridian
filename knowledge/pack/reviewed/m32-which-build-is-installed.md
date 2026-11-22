# M32. Is the new version really installed?
- **Problem:** All builds carry the same version number, so the number does not tell which commit is on the phone.
- **Symptoms:** After an update it is unclear whether the apps changed.
- **Steps:**
  1. In Termux: `cd ~/meridian && git log --oneline -1` shows the commit you built from.
  2. `gh run list --limit 1` must show that commit's title as completed before you sign.
  3. Open the screen that the commit changed and look for the change. Keep one visible marker per update in mind (a new button, a new header).
- **Why it works:** The only proof of an installed build is the behaviour it brought.
- **Verify:** The marker of the newest commit is on the screen.
- **Tested:** confirmed on a Galaxy S26, Termux, November 2026
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
