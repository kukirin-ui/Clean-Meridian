# T24. A script started by an app or by cron hangs
- **Question:** How do I stop a script started by an app or by cron from hanging waiting for keyboard input?
- **Also asked as:** script hangs waiting for input; cron job waits for keyboard input; script sleeps when run by app or cron
- **Answer:** A command in the script reads from the keyboard, so with no terminal it waits forever. Fix it by putting `exec </dev/null` on the first line, using non-interactive forms like `pkg install -y`, `export DEBIAN_FRONTEND=noninteractive`, `git merge --no-edit`, `ssh -o BatchMode=yes`, and limiting anything that can stall with `timeout 60 COMMAND`.
- **Problem:** Some command in the script reads from the keyboard. Started without a terminal, it waits for input that never comes.
- **Symptoms:** The job never finishes; `ps` shows it sleeping; the last output is a prompt.
- **Steps:**
  1. Give the whole script no input: put `exec </dev/null` on its first line.
  2. Use the non-interactive form of each tool: `pkg install -y`, `export DEBIAN_FRONTEND=noninteractive`, `git merge --no-edit`, `ssh -o BatchMode=yes`.
  3. Limit anything that can stall: `timeout 60 COMMAND`.
  4. Run it with `sh script.sh </dev/null`: it ends by itself.
- **Verify:** Run it with `sh script.sh </dev/null`: it ends by itself.
- **Why it works:** With input closed, a read returns "end of file" at once, so the command fails or continues instead of waiting.
- **How we know:** Tested in the build workspace only (automated tests), not yet on a phone (a check that sleeps is cut off by its timeout).
- **Open:** Tested only in the build workspace (automated tests), not yet on a phone; a check that sleeps is cut off by its timeout. The card does not say what to do if the script still hangs after these steps.
- **Tested:** tested in the build workspace only (automated tests), not yet on a phone (a check that sleeps is cut off by its timeout)
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
