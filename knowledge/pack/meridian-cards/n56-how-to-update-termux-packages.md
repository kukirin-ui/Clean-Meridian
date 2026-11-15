# How to update Termux packages
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Problem:** You want to update all installed packages in Termux to their latest repository versions safely.
- **Steps:**
  1. Open Termux and refresh the package index: `pkg update`.
  2. Upgrade all installed packages: `pkg upgrade`.
  3. Press `y` and Enter when prompted to confirm the download size.
  4. If `dpkg` asks whether to keep your existing configuration file or install the package maintainer's version, press Enter to accept the default (`N`, keep local config) unless you want a clean reset.
- **Why it works:** `pkg update` fetches current `Packages` metadata from your chosen mirror, and `pkg upgrade` downloads and unpacks newer `.deb` versions into `$PREFIX`.
- **Stop when:** `pkg upgrade` finishes and returns to the `$` prompt with zero errors.
- **Common mistakes:** Running `pkg upgrade` without `pkg update` first, or closing Termux mid-upgrade and leaving `dpkg` in an interrupted state.
- **Sources:** Termux Wiki, "Package Management", https://wiki.termux.com/wiki/Package_Management, 2026.
- **As of:** 2026-11
- **Source check:** not confirmed: the site blocks automated browsers, so the link could not be opened on 2026-11-15 (not known to be dead)
- **Area:** termux
