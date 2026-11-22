# M29. A command shows "Running in Termux" and never ends
- **Question:** How do I stop a Termux Console command that shows "Running in Termux" and never ends?
- **Also asked as:** command hangs in Termux Console; Termux Console asks a question and never ends; press Enter required but Console won't accept input
- **Answer:** The command is waiting for terminal input (a yes/no question, password, or Enter) that the Console cannot provide, so it blocks forever. Run it with `-y` for pkg and apt, `--no-edit` for git merges, or `yes | COMMAND` when it only wants confirmation; for a command that must be answered by hand, use Open Termux and run it there.
- **Problem:** The command asked a question (yes/no, a password, "press Enter"). The Console is not a terminal, so nobody can answer and the command waits for ever.
- **Symptoms:** The run bar stays on "Running in Termux"; the last output line is a question; other commands are refused with "still running".
- **Steps:**
  1. Press Stop.
  2. Run the command in a form that asks nothing: `-y` for pkg and apt, `--no-edit` for git merges, `yes | COMMAND` when it only wants confirmation.
  3. For a command that must be answered by hand, use Open Termux and run it there.
  4. From version 2.5.1 every Console job gets no terminal input, so a question fails at once instead of waiting, and the run bar shows how long it has been silent.
- **Verify:** The command ends, with an exit code, and the Console accepts the next one.
- **Why it works:** A program that reads from a terminal blocks until input arrives. Giving it "end of input" makes it give up instead.
- **How we know:** Tested: hang seen on a Galaxy S26, Termux, November 2026 (termux-setup-storage); the fix is tested in the build workspace only (automated tests), not yet on a phone.
- **Open:** The card says the fix is tested in the build workspace only (automated tests), not yet on a phone, so phone behaviour is not fully confirmed.
- **Tested:** hang seen on a Galaxy S26, Termux, November 2026 (termux-setup-storage); the fix is tested in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
