# Unable to locate package in Termux
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Problem:** Running `pkg install` fails with `E: Unable to locate package`.
- **Steps:**
  1. Refresh package metadata and switch to an active mirror if needed: `pkg update`.
  2. Search for the exact Termux package name: `pkg search keyword` (for example, `pkg search dig` finds `dnsutils`).
  3. If `pkg update` reports mirror connection errors, run `termux-change-repo` and select a different mirror group.
  4. If the tool requires root or X11 packages, check whether it lives in an official sub-repository (`pkg install root-repo` or `pkg install x11-repo`) before retrying.
- **Why it works:** Termux uses its own package names rather than Debian/Ubuntu names, and stale mirror caches or disabled sub-repositories hide valid packages.
- **Stop when:** `pkg search` finds the package and `pkg install` completes without errors.
- **Common mistakes:** Trying to install standard desktop Linux packages (such as `systemd` or `docker`) that are incompatible with Android's kernel and do not exist in Termux.
- **Sources:** Termux Wiki, "Package Management", https://wiki.termux.com/wiki/Package_Management, 2026.
- **As of:** 2026-11
- **Source check:** not confirmed: the site blocks automated browsers, so the link could not be opened on 2026-11-15 (not known to be dead)
- **Area:** termux
