# How to install a .deb file
- **Question:** How do I install a .deb file in Termux on Android?
- **Also asked as:** how to install a deb file in termux; pkg install ./package.deb not working; dpkg -i package.deb missing dependencies termux
- **Answer:** Use `pkg install ./package.deb` (with the `./` prefix) to install a local .deb file in Termux; this invokes apt on the local path, verifies architecture compatibility, and resolves missing Termux dependencies automatically. If you previously ran `dpkg -i package.deb` and it reported missing dependencies, run `apt --fix-broken install`.
- **Problem:** You have a local `.deb` package file built specifically for Termux and want to install it.
- **Steps:**
  1. Confirm the `.deb` file was built for Termux and matches your device's CPU architecture (`uname -m`, typically `aarch64`); standard Debian or Ubuntu `.deb` files will not work.
  2. Move the file into your Termux home directory: `cp ~/storage/downloads/package.deb ~/`.
  3. Install the package and resolve any missing Termux dependencies automatically using `apt`: `pkg install ./package.deb` (include the `./` prefix).
  4. If `dpkg -i package.deb` was used earlier and reported missing dependencies, run `apt --fix-broken install`.
- **Verify:** Installation completes with exit code 0 and the program runs.
- **Why it works:** `pkg install ./file.deb` invokes `apt` on a local path, verifying architecture compatibility and downloading required libraries from Termux repositories.
- **How we know:** Not recorded in the card.
- **Open:** The card says standard Debian/Ubuntu .deb files will not work and warns against desktop ARM64 Debian files, but does not give a command to check the .deb's architecture beyond `uname -m`; `dpkg -i` may still be attempted by users. The card's source check notes the Termux Wiki link could not be opened on 2026-11-15, so the cited source is not confirmed.
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Stop when:** Installation completes with exit code 0 and the program runs.
- **Common mistakes:** Trying to install desktop ARM64 Debian `.deb` files, which fail because Termux uses `/data/data/com.termux/files/usr` instead of `/usr` and links against Android's bionic libc.
- **Sources:** Termux Wiki, "Package Management", https://wiki.termux.com/wiki/Package_Management, 2026.
- **As of:** 2026-11
- **Source check:** not confirmed: the site blocks automated browsers, so the link could not be opened on 2026-11-15 (not known to be dead)
