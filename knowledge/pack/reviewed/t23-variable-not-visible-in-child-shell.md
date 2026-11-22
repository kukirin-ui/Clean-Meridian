# T23. A variable is empty inside sh -c or a script
- **Question:** Why is my shell variable empty inside sh -c or a script?
- **Also asked as:** variable empty in sh -c; sh -c variable not set; NAME=value sh -c '...' empty variable
- **Answer:** A shell variable belongs to the shell that set it, so a child process such as `sh -c`, a script, or `timeout CMD` only sees variables that were exported. Fix it by exporting the variable with `export NAME=value`, or set it inline for one command with `NAME=value sh -c '...'`.
- **Problem:** A shell variable belongs to the shell that set it. A child process (`sh -c`, a script, `timeout CMD`) only sees variables that were exported.
- **Symptoms:** A command works when typed, but inside `sh -c "..."` the variable is empty: "no input files", "No such file or directory".
- **Steps:**
  1. Export it: `export NAME=value`, or `NAME=value sh -c '...'` for one command.
  2. Check what the child sees: `sh -c 'echo "[$NAME]"'`.
- **Verify:** `sh -c 'echo "[$NAME]"'` prints the value between the brackets.
- **Why it works:** Only exported variables are copied into a new process.
- **How we know:** Tested: bug made and fixed in the build workspace only (automated tests), not yet on a phone.
- **Open:** The card says the bug was tested and fixed only in the build workspace with automated tests, not yet on a phone, so phone behaviour is not confirmed.
- **Tested:** bug made and fixed in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
