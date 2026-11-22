# T18. pkg install: Unable to locate package
- **Problem:** `pkg install NAME` says the package does not exist.
- **Symptoms:** `E: Unable to locate package NAME`; a command from a Linux guide (apt install …) fails in Termux.
- **Steps:**
  1. Refresh the lists first: `pkg update`.
  2. Search the real name: `pkg search WORD` (Termux names can differ from Debian or Ubuntu names).
  3. Some tools live in extra repositories: `pkg install x11-repo` or `pkg install tur-repo`, then `pkg update` and search again.
  4. Python modules are often packages too (card T09); do not invent a package name.
- **Why it works:** pkg only knows the packages in the downloaded lists of the enabled repositories.
- **Verify:** `pkg search WORD` lists the package and `pkg install` finishes; `command -v TOOL` prints a path.
- **Sources:** Termux wiki "Package management"; `pkg help`.
- **Fixed by:** Meridian Family knowledge pack (draft)
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
