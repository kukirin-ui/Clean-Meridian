# How to create and run a Bash script
- **Question:** How do I create and run a Bash script on Linux or Termux?
- **Also asked as:** how to make a bash script executable; bash script permission denied; run .sh file on Termux
- **Answer:** Create the script with the shebang `#!/usr/bin/env bash` as the first line, add your commands below it, save the file, then grant execute permission with `chmod u+x backup.sh` (or `chmod +x backup.sh`). Run it from the current directory with `./backup.sh`; if it is not in a folder on `$PATH`, move it to `~/.local/bin/`.
- **Problem:** You want to save shell commands into an executable `.sh` script file and run it on Linux or Termux.
- **Steps:**
  1. Create a file (for example `backup.sh`) whose first line is the shebang: `#!/usr/bin/env bash`.
  2. Add your shell commands below the shebang and save the file.
  3. Grant execute permission to the file owner: `chmod u+x backup.sh` (or `chmod +x backup.sh`).
  4. Run the script from the current directory using `./backup.sh` (or move it into a folder on `$PATH` such as `~/.local/bin/`).
- **Verify:** ./backup.sh executes your commands without `Permission denied` or `bad interpreter`.
- **Why it works:** #!/usr/bin/env bash tells the Linux kernel's program loader to locate `bash` in `$PATH` and pass the script file to it, which works across both standard Linux (`/bin/bash`) and Termux (`$PREFIX/bin/bash`).
- **How we know:** Not recorded in the card.
- **Kind:** method
- **Branch:** 5.9 Cybersecurity (defense-first, authorized offense)
- **Stop when:** `./backup.sh` executes your commands without `Permission denied` or `bad interpreter`.
- **Common mistakes:** Typing `backup.sh` without `./` (current directory is excluded from `$PATH` for security) or saving the file with Windows CRLF (`\r\n`) line endings instead of Unix LF (`\n`).
- **Sources:** GNU Bash Reference Manual, "Shell Scripts", https://www.gnu.org/software/bash/manual/bash.html#Shell-Scripts, 2026.
- **As of:** 2026-11
- **Source check:** not confirmed: the site blocks automated browsers, so the link could not be opened on 2026-11-15 (not known to be dead)
