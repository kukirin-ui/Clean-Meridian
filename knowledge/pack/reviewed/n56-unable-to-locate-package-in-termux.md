# Unable to locate package in Termux
- **Question:** How do I fix `E: Unable to locate package` when running `pkg install` in Termux?
- **Also asked as:** pkg install unable to locate package; E: Unable to locate package Termux; package not found in Termux
- **Answer:** Run `pkg update` to refresh package metadata, then search for the exact Termux package name with `pkg search keyword` (for example, `pkg search dig` finds `dnsutils`). If `pkg update` reports mirror connection errors, run `termux-change-repo` and select a different mirror group; if the tool needs root or X11 packages, install the official sub-repository with `pkg install root-repo` or `pkg install x11-repo` before retrying.
- **Problem:** Running `pkg install` fails with `E: Unable to locate package`.
- **Symptoms:** E: Unable to locate package
- **Steps:**
  1. Refresh package metadata and switch to an active mirror if needed: `pkg update`.
  2. Search for the exact Termux package name: `pkg search keyword` (for example, `pkg search dig` finds `dnsutils`).
  3. If `pkg update` reports mirror connection errors, run `termux-change-repo` and select a different mirror group.
  4. If the tool requires root or X11 packages, check whether it lives in an official sub-repository (`pkg install root-repo` or `pkg install x11-repo`) before retrying.
- **Verify:** `pkg search` finds the package and `pkg install` completes without errors.
- **Why it works:** Termux uses its own package names rather than Debian/Ubuntu names, and stale mirror caches or disabled sub-repositories hide valid packages.
- **How we know:** Not recorded in the card.
- **Open:** The card notes the Termux Wiki source could not be opened on 2026-11-15 (site blocks automated browsers), so the cited URL is unverified. The card does not say which mirror group to pick or how to confirm a package name beyond the `pkg search` example.
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Stop when:** `pkg search` finds the package and `pkg install` completes without errors.
- **Common mistakes:** Trying to install standard desktop Linux packages (such as `systemd` or `docker`) that are incompatible with Android's kernel and do not exist in Termux.
- **Sources:** Termux Wiki, "Package Management", https://wiki.termux.com/wiki/Package_Management, 2026.
- **As of:** 2026-11
- **Source check:** not confirmed: the site blocks automated browsers, so the link could not be opened on 2026-11-15 (not known to be dead)
