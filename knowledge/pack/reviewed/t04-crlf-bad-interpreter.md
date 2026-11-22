# T04. Script fails with bad interpreter or $'\r': command not found
- **Problem:** A shell script copied from Windows or the web will not run in Termux.
- **Symptoms:** `bad interpreter: No such file or directory`, `$'\r': command not found`, or `/bin/bash` not found.
- **Steps:**
  1. Remove Windows line endings: `sed -i 's/\r$//' script.sh`.
  2. Termux has no /bin/bash: change the first line to `#!/data/data/com.termux/files/usr/bin/bash`, or run `termux-fix-shebang script.sh`.
  3. Make it runnable: `chmod +x script.sh`, then `./script.sh`.
- **Why it works:** The kernel reads the shebang path literally; a trailing \r or a Linux-only path does not exist on Android.
- **Verify:** `head -1 script.sh | od -c | head -2` shows no `\r`, and the script runs.
- **Sources:** Termux wiki (termux-fix-shebang); Parallel auto-fix rules (CRLF, shebang).
- **Fixed by:** Meridian Family 2.4.3 (from Parallel's fix rules)
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
