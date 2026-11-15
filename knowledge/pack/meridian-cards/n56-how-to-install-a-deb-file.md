# How to install a .deb file
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Problem:** You have a local `.deb` package file built specifically for Termux and want to install it.
- **Steps:**
  1. Confirm the `.deb` file was built for Termux and matches your device's CPU architecture (`uname -m`, typically `aarch64`); standard Debian or Ubuntu `.deb` files will not work.
  2. Move the file into your Termux home directory: `cp ~/storage/downloads/package.deb ~/`.
  3. Install the package and resolve any missing Termux dependencies automatically using `apt`: `pkg install ./package.deb` (include the `./` prefix).
  4. If `dpkg -i package.deb` was used earlier and reported missing dependencies, run `apt --fix-broken install`.
- **Why it works:** `pkg install ./file.deb` invokes `apt` on a local path, verifying architecture compatibility and downloading required libraries from Termux repositories.
- **Stop when:** Installation completes with exit code 0 and the program runs.
- **Common mistakes:** Trying to install desktop ARM64 Debian `.deb` files, which fail because Termux uses `/data/data/com.termux/files/usr` instead of `/usr` and links against Android's bionic libc.
- **Sources:** Termux Wiki, "Package Management", https://wiki.termux.com/wiki/Package_Management, 2026.
- **As of:** 2026-11
- **Source check:** not confirmed: the site blocks automated browsers, so the link could not be opened on 2026-11-15 (not known to be dead)
- **Area:** termux
