# T18. pkg install: Unable to locate package
- **Question:** How do I fix `pkg install` saying "Unable to locate package" in Termux?
- **Also asked as:** pkg install says package does not exist; E: Unable to locate package; apt install fails in Termux
- **Answer:** Run `pkg update` to refresh the package lists, then search the real name with `pkg search WORD`; if the tool is in an extra repository, install it with `pkg install x11-repo` or `pkg install tur-repo`, run `pkg update` again, and search. Python modules are often packages too, so do not invent a package name.
- **Problem:** `pkg install NAME` says the package does not exist. Symptoms: `E: Unable to locate package NAME`; a command from a Linux guide (apt install …) fails in Termux.
- **Symptoms:** `E: Unable to locate package NAME`; a command from a Linux guide (apt install …) fails in Termux.
- **Steps:**
  1. Refresh the lists first: `pkg update`.
  2. Search the real name: `pkg search WORD` (Termux names can differ from Debian or Ubuntu names).
  3. Some tools live in extra repositories: `pkg install x11-repo` or `pkg install tur-repo`, then `pkg update` and search again.
  4. Python modules are often packages too (card T09); do not invent a package name.
- **Verify:** `pkg search WORD` lists the package and `pkg install` finishes; `command -v TOOL` prints a path.
- **Why it works:** pkg only knows the packages in the downloaded lists of the enabled repositories.
- **How we know:** Not recorded in the card.
- **Sources:** Termux wiki "Package management"; `pkg help`.
- **Fixed by:** Meridian Family knowledge pack (draft)
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
