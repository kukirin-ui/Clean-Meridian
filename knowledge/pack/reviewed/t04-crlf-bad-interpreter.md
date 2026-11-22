# T04. Script fails with bad interpreter or $'\r': command not found
- **Question:** How do I fix a Termux script that fails with bad interpreter or $'\r': command not found?
- **Also asked as:** script.sh bad interpreter: No such file or directory; $'\r': command not found in Termux; bash not found in Termux script
- **Answer:** A script copied from Windows has CRLF line endings and/or a Linux shebang that does not exist on Android. Remove the carriage returns with `sed -i 's/\r$//' script.sh`, fix the shebang to `#!/data/data/com.termux/files/usr/bin/bash` or run `termux-fix-shebang script.sh`, then make it runnable with `chmod +x script.sh` and execute `./script.sh`.
- **Problem:** A shell script copied from Windows or the web will not run in Termux. Symptoms: `bad interpreter: No such file or directory`, `$'\r': command not found`, or `/bin/bash` not found.
- **Symptoms:** `bad interpreter: No such file or directory`, `$'\r': command not found`, or `/bin/bash` not found.
- **Steps:**
  1. Remove Windows line endings: `sed -i 's/\r$//' script.sh`.
  2. Termux has no /bin/bash: change the first line to `#!/data/data/com.termux/files/usr/bin/bash`, or run `termux-fix-shebang script.sh`.
  3. Make it runnable: `chmod +x script.sh`, then `./script.sh`.
- **Verify:** `head -1 script.sh | od -c | head -2` shows no `\r`, and the script runs.
- **Why it works:** The kernel reads the shebang path literally; a trailing \r or a Linux-only path does not exist on Android.
- **How we know:** Not recorded in the card.
- **Sources:** Termux wiki (termux-fix-shebang); Parallel auto-fix rules (CRLF, shebang).
- **Fixed by:** Meridian Family 2.4.3 (from Parallel's fix rules)
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
