# How to kill a process
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Problem:** A command or background script in Termux is frozen or using high CPU and you need to stop it.
- **Steps:**
  1. List running Termux processes with `ps -ef` or search by name with `pgrep -a python` (replace `python` with the program name).
  2. Note the numerical PID (Process ID) in the first column of `pgrep -a`.
  3. Send a graceful termination signal (`SIGTERM`) first so the program can clean up temporary files: `kill PID`.
  4. Wait 3 seconds and check `pgrep -a python`; if it is still stuck, force-stop it with `kill -9 PID` (`SIGKILL`).
- **Why it works:** `kill PID` sends `SIGTERM` (signal 15), asking the process to exit cleanly, whereas `kill -9` instructs the Linux kernel to terminate it immediately.
- **Stop when:** `pgrep -a` no longer lists the PID.
- **Common mistakes:** Using `ps aux | grep name` and accidentally killing the `grep` PID, or using `kill -9` first on databases and downloads before trying plain `kill`.
- **Sources:** Linux man-pages, `kill(1)`, https://man7.org/linux/man-pages/man1/kill.1.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
- **Area:** termux
