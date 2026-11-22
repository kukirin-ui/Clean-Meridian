# How to update Termux packages
- **Question:** How do I update all Termux packages to their latest versions?
- **Also asked as:** update all Termux packages; upgrade Termux packages to latest versions; Termux pkg upgrade not working / dpkg interrupted
- **Answer:** Run `pkg update` to refresh the package index, then `pkg upgrade` to upgrade all installed packages; confirm the download size by pressing `y` and Enter, and accept the default configuration prompt by pressing Enter (keeping your local config) unless you want a clean reset.
- **Problem:** You want to update all installed packages in Termux to their latest repository versions safely.
- **Steps:**
  1. Open Termux and refresh the package index: `pkg update`.
  2. Upgrade all installed packages: `pkg upgrade`.
  3. Press `y` and Enter when prompted to confirm the download size.
  4. If `dpkg` asks whether to keep your existing configuration file or install the package maintainer's version, press Enter to accept the default (`N`, keep local config) unless you want a clean reset.
- **Verify:** `pkg upgrade` finishes and returns to the `$` prompt with zero errors.
- **Why it works:** `pkg update` fetches current `Packages` metadata from your chosen mirror, and `pkg upgrade` downloads and unpacks newer `.deb` versions into `$PREFIX`.
- **How we know:** Not recorded in the card.
- **Open:** The card notes the source could not be opened on 2026-11-15 (site blocks automated browsers), so the link is not confirmed live. The card does not specify what to do if `dpkg` is left in an interrupted state after closing Termux mid-upgrade.
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Stop when:** `pkg upgrade` finishes and returns to the `$` prompt with zero errors.
- **Common mistakes:** Running `pkg upgrade` without `pkg update` first, or closing Termux mid-upgrade and leaving `dpkg` in an interrupted state.
- **Sources:** Termux Wiki, "Package Management", https://wiki.termux.com/wiki/Package_Management, 2026.
- **As of:** 2026-11
- **Source check:** not confirmed: the site blocks automated browsers, so the link could not be opened on 2026-11-15 (not known to be dead)
