# How to run a command in the background
- **Question:** How do I run a command in the background in Termux?
- **Also asked as:** run command in background termux; keep command running after closing terminal termux; background job termux & tmux
- **Answer:** Append `&` and redirect output so logs do not flood your screen: `command > output.log 2>&1 &`. View active background jobs in the current shell with `jobs`. Bring a background job back to the foreground with `fg %1` (using its job number). If you plan to close the terminal tab or switch apps, run the command inside `tmux` (`pkg install tmux`, then `tmux new -s work`) instead of plain `&`.
- **Problem:** You want a command to keep running in Termux while you use the terminal prompt for other work.
- **Steps:**
  1. Append `&` and redirect output so logs do not flood your screen: `command > output.log 2>&1 &`.
  2. View active background jobs in the current shell with `jobs`.
  3. Bring a background job back to the foreground with `fg %1` (using its job number).
  4. If you plan to close the terminal tab or switch apps, run the command inside `tmux` (`pkg install tmux`, then `tmux new -s work`) instead of plain `&`.
- **Verify:** The shell returns your prompt immediately and `jobs` or `ps` shows the process running.
- **Why it works:** `&` forks the process asynchronously in the current shell session, while `tmux` detaches the session from the terminal window. Neither prevents Android from killing the entire Termux app process under memory pressure.
- **How we know:** Not recorded in the card.
- **Open:** The card says neither `&` nor `tmux` prevents Android from killing the entire Termux app process under memory pressure, so background jobs can still be lost under memory pressure. The card notes the GNU Bash Manual source could not be opened on 2026-11-15 (not known to be dead), so the source is not confirmed.
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Stop when:** The shell returns your prompt immediately and `jobs` or `ps` shows the process running.
- **Common mistakes:** Using plain `command &` and closing the Termux session, which sends `SIGHUP` and terminates the child process.
- **Sources:** GNU Bash Manual, "Job Control", https://www.gnu.org/software/bash/manual/html_node/Job-Control.html, 2026.
- **As of:** 2026-11
- **Source check:** not confirmed: the site blocks automated browsers, so the link could not be opened on 2026-11-15 (not known to be dead)
