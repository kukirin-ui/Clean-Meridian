# T05. proot-distro: distribution is not installed
- **Question:** How do I fix `proot-distro login debian` saying the distribution is not installed?
- **Also asked as:** proot-distro login debian not installed; Error: distribution 'debian' is not installed; install proot-distro debian
- **Answer:** The distribution has not been installed yet, so `proot-distro login debian` fails with `Error: distribution 'debian' is not installed.` Run `proot-distro install debian` to unpack the rootfs, then run `proot-distro login debian` to enter it.
- **Problem:** `proot-distro login NAME` fails with `Error: distribution 'debian' is not installed.`
- **Symptoms:** Error: distribution 'debian' is not installed.
- **Steps:**
  1. List what is available and installed: `proot-distro list`.
  2. Install it once: `proot-distro install debian` (about 100-300 MB).
  3. Log in: `proot-distro login debian`.
- **Verify:** `proot-distro login debian -- cat /etc/os-release` prints Debian.
- **Why it works:** login only starts a rootfs that install has already unpacked.
- **How we know:** Not recorded in the card.
- **Sources:** proot-distro README (termux/proot-distro); Parallel auto-fix rule.
- **Fixed by:** Meridian Family 2.4.3 (from Parallel's fix rules)
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
