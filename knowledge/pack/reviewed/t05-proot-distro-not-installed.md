# T05. proot-distro: distribution is not installed
- **Problem:** `proot-distro login NAME` fails.
- **Symptoms:** `Error: distribution 'debian' is not installed.`
- **Steps:**
  1. List what is available and installed: `proot-distro list`.
  2. Install it once: `proot-distro install debian` (about 100-300 MB).
  3. Log in: `proot-distro login debian`.
- **Why it works:** login only starts a rootfs that install has already unpacked.
- **Verify:** `proot-distro login debian -- cat /etc/os-release` prints Debian.
- **Sources:** proot-distro README (termux/proot-distro); Parallel auto-fix rule.
- **Fixed by:** Meridian Family 2.4.3 (from Parallel's fix rules)
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
