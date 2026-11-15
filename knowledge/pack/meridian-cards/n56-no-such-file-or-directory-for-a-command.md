# No such file or directory for a command
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Problem:** Running a script or binary in Termux fails with `No such file or directory` even though `ls` shows the file exists.
- **Steps:**
  1. Check the script's first line with `head -n 1 script.sh`; standard Linux paths like `#!/bin/bash` do not exist on Android, so run `termux-fix-shebang script.sh`.
  2. Check for Windows CRLF (`\r\n`) line endings with `file script.sh`; if present, remove them with `sed -i 's/\r$//' script.sh`.
  3. For a compiled binary, run `file ./binary` and `uname -m` to verify the CPU architecture matches (for example, `aarch64` vs `x86_64`).
  4. Check dynamic linker dependencies with `ldd ./binary`; standard glibc Linux binaries fail on Android's bionic libc.
- **Why it works:** The kernel returns `ENOENT` (`No such file or directory`) when the shebang interpreter path, trailing `\r` character, or ELF dynamic linker is missing.
- **Stop when:** The script or binary starts executing normally.
- **Common mistakes:** Assuming the error refers to the script filename itself rather than the interpreter path inside line 1.
- **Sources:** Termux Wiki, "Differences from Linux", https://wiki.termux.com/wiki/Differences_from_Linux, 2026.
- **As of:** 2026-11
- **Source check:** not confirmed: the site blocks automated browsers, so the link could not be opened on 2026-11-15 (not known to be dead)
- **Area:** termux
