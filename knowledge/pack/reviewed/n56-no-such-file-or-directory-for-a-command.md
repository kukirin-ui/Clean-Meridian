# No such file or directory for a command
- **Question:** How do I fix `No such file or directory` when running a script or binary in Termux?
- **Also asked as:** No such file or directory for a command in Termux; script.sh No such file or directory; termux-fix-shebang not found
- **Answer:** The kernel returns ENOENT when the shebang interpreter path in line 1 does not exist on Android, when the script has Windows CRLF line endings, or when a compiled binary's ELF dynamic linker is missing. Fix the shebang with `termux-fix-shebang script.sh`, strip CRLF with `sed -i 's/\r$//' script.sh`, and check the binary with `file ./binary` and `uname -m` for architecture matches and `ldd ./binary` for the dynamic linker.
- **Problem:** Running a script or binary in Termux fails with `No such file or directory` even though `ls` shows the file exists.
- **Symptoms:** Running a script or binary in Termux fails with `No such file or directory` even though `ls` shows the file exists.
- **Steps:**
  1. Check the script's first line with `head -n 1 script.sh`; standard Linux paths like `#!/bin/bash` do not exist on Android, so run `termux-fix-shebang script.sh`.
  2. Check for Windows CRLF (`\r\n`) line endings with `file script.sh`; if present, remove them with `sed -i 's/\r$//' script.sh`.
  3. For a compiled binary, run `file ./binary` and `uname -m` to verify the CPU architecture matches (for example, `aarch64` vs `x86_64`).
  4. Check dynamic linker dependencies with `ldd ./binary`; standard glibc Linux binaries fail on Android's bionic libc.
- **Verify:** The script or binary starts executing normally.
- **Why it works:** The kernel returns `ENOENT` (`No such file or directory`) when the shebang interpreter path, trailing ` ` character, or ELF dynamic linker is missing.
- **How we know:** Not recorded in the card.
- **Open:** The card says standard Linux paths like `#!/bin/bash` do not exist on Android, but does not name the actual interpreter path that does exist, so the user may not know what to run after `termux-fix-shebang`. The card lists `ldd ./binary` as a check but does not say what to do if the dynamic linker is missing (e.g., install bionic compatibility or use a different binary).
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Stop when:** The script or binary starts executing normally.
- **Common mistakes:** Assuming the error refers to the script filename itself rather than the interpreter path inside line 1.
- **Sources:** Termux Wiki, "Differences from Linux", https://wiki.termux.com/wiki/Differences_from_Linux, 2026.
- **As of:** 2026-11
- **Source check:** not confirmed: the site blocks automated browsers, so the link could not be opened on 2026-11-15 (not known to be dead)
