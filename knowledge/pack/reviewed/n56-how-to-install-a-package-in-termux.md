# How to install a package in Termux
- **Question:** How do I install a package in Termux?
- **Also asked as:** how to install a package in termux; pkg install not working; install nano in termux
- **Answer:** Use the `pkg` package manager: run `pkg update` to refresh the repository index, then `pkg install nano` (replace `nano` with the package name), confirm with `y` when prompted for disk usage, and verify with `nano --version`. Make sure Termux and any add-ons were installed from the same release channel (all from F-Droid or all from GitHub Releases).
- **Problem:** You want to install a command-line program or tool in Termux using the `pkg` package manager.
- **Steps:**
  1. Ensure Termux and any add-ons (such as Termux:API) were installed from the same release channel (all from F-Droid or all from GitHub Releases).
  2. Open Termux and refresh the repository index: `pkg update`.
  3. Install the target package: `pkg install nano` (replace `nano` with the package name).
  4. Type `y` and press Enter when prompted to confirm disk usage.
  5. Verify the binary runs: `nano --version`.
- **Verify:** Installation exits with status 0 and the installed command prints its version or help output.
- **Why it works:** `pkg` wraps `apt`, selects a working repository mirror automatically, downloads `.deb` archives built for Android's bionic libc, and installs them into `$PREFIX` (`/data/data/com.termux/files/usr`).
- **How we know:** Not recorded in the card.
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Stop when:** Installation exits with status 0 and the installed command prints its version or help output.
- **Common mistakes:** Installing Termux from Google Play (deprecated) or mixing F-Droid and GitHub APKs, which breaks add-on permissions due to mismatched signing keys.
- **Sources:** Termux Wiki, "Package Management", https://wiki.termux.com/wiki/Package_Management, 2026; Termux GitHub README, https://github.com/termux/termux-app#installation, 2026.
- **As of:** 2026-11
- **Source check:** partly checked on 2026-11-15: 1 of 2 links opened; the rest block automated browsers
