# T24. A script started by an app or by cron hangs
- **Problem:** Some command in it reads from the keyboard. Started without a terminal, it waits for input that never comes.
- **Symptoms:** The job never finishes; `ps` shows it sleeping; the last output is a prompt.
- **Steps:**
  1. Give the whole script no input: put `exec </dev/null` on its first line.
  2. Use the non-interactive form of each tool: `pkg install -y`, `export DEBIAN_FRONTEND=noninteractive`, `git merge --no-edit`, `ssh -o BatchMode=yes`.
  3. Limit anything that can stall: `timeout 60 COMMAND`.
- **Why it works:** With input closed, a read returns "end of file" at once, so the command fails or continues instead of waiting.
- **Verify:** Run it with `sh script.sh </dev/null`: it ends by itself.
- **Tested:** tested in the build workspace only (automated tests), not yet on a phone (a check that sleeps is cut off by its timeout)
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
