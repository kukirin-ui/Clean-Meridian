# How to fix broken package installs
- **Question:** How do I fix broken package installs in Termux (dpkg was interrupted, unmet dependencies, GPG error)?
- **Also asked as:** dpkg was interrupted error in Termux; unmet dependencies after pkg install; GPG error EXPKEYSIG Termux package install
- **Answer:** Run `dpkg --configure -a` to finish half-installed packages, then `apt --fix-broken install` to repair broken dependency chains. If `pkg update` still reports `GPG error` or `EXPKEYSIG`, update the Termux APK from F-Droid or GitHub Releases to match your existing install channel.
- **Problem:** `pkg install` or `pkg upgrade` fails with `dpkg was interrupted`, `unmet dependencies`, or signature errors in Termux.
- **Symptoms:** `pkg install` or `pkg upgrade` fails with `dpkg was interrupted`, `unmet dependencies`, or signature errors in Termux.
- **Steps:**
  1. If a previous install was interrupted, finish configuring unpacked packages: `dpkg --configure -a`.
  2. Repair broken dependency chains: `apt --fix-broken install`.
  3. Switch to a healthy repository mirror by running `termux-change-repo`, selecting a mirror group, and running `pkg update`.
  4. If `pkg update` still reports `GPG error` or `EXPKEYSIG`, your Termux APK is outdated; download the latest release from F-Droid or GitHub Releases (matching your existing install channel) and update the app.
- **Verify:** `pkg update && pkg upgrade` runs cleanly with zero errors.
- **Why it works:** `dpkg --configure -a` completes half-installed packages, `apt --fix-broken install` fetches missing libraries, and `termux-change-repo` bypasses offline mirrors.
- **How we know:** Not recorded in the card.
- **Open:** The card warns that installing a new Termux APK from F-Droid over an existing GitHub Releases build can fail with `App not installed` due to different signing certificates, so the correct APK source must match the existing install channel.
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Stop when:** `pkg update && pkg upgrade` runs cleanly with zero errors.
- **Common mistakes:** Installing a new Termux APK from F-Droid over an existing GitHub Releases build, which fails with `App not installed` due to different signing certificates.
- **Sources:** Termux Wiki, "Package Management", https://wiki.termux.com/wiki/Package_Management, 2026.
- **As of:** 2026-11
- **Source check:** not confirmed: the site blocks automated browsers, so the link could not be opened on 2026-11-15 (not known to be dead)
