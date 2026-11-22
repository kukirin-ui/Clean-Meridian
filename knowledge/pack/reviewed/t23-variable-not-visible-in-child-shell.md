# T23. A variable is empty inside sh -c or a script
- **Problem:** A shell variable belongs to the shell that set it. A child process (`sh -c`, a script, `timeout CMD`) only sees variables that were exported.
- **Symptoms:** A command works when typed, but inside `sh -c "..."` the variable is empty: "no input files", "No such file or directory".
- **Steps:**
  1. Export it: `export NAME=value`, or `NAME=value sh -c '...'` for one command.
  2. Check what the child sees: `sh -c 'echo "[$NAME]"'`.
- **Why it works:** Only exported variables are copied into a new process.
- **Verify:** `sh -c 'echo "[$NAME]"'` prints the value between the brackets.
- **Tested:** bug made and fixed in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
