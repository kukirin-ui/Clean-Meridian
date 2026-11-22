# What happens when Android kills Termux
- **Question:** Why does Android kill Termux in the background and what happens to my scripts and files?
- **Also asked as:** why does Android close Termux in the background; what happens to my tmux sessions when Termux is killed; does Termux crash when Android kills it
- **Answer:** Android's Low Memory Killer or phantom process monitor terminates the com.termux process tree, so every child process (shell, tmux server, sshd, downloads) dies immediately with SIGKILL. Files saved on disk before the kill remain intact, but partially written files or unsaved editor buffers are lost, and reopening Termux starts a fresh shell session.
- **Problem:** Why Android closes Termux in the background and what happens to running scripts and files when it does.
- **Symptoms:** Background `tmux` sessions inside Termux do not survive; the entire app process tree is terminated, and downloads or unsaved work are lost.
- **Steps:**
  1. Understand that Android manages RAM aggressively by terminating background app processes through its Low Memory Killer (LMK) or phantom process monitor when foreground apps need memory.
  2. Know that when Android kills the `com.termux` process, every child process inside it—including shells, `tmux` servers, `sshd`, and downloads—terminates immediately with `SIGKILL`.
  3. Know that files saved on disk before the kill remain intact, but partially written files or unsaved editor buffers are lost.
  4. Know that reopening Termux starts a fresh shell session.
- **Verify:** When Android kills the Termux app process, do background `tmux` sessions inside Termux survive? (No, the entire app process tree is terminated)
- **Why it works:** Android aggressively manages RAM by terminating background app processes through its Low Memory Killer (LMK) or phantom process monitor when foreground apps need memory, so the whole process tree under com.termux is killed with SIGKILL.
- **How we know:** Not recorded in the card.
- **Open:** The card does not say how to prevent or delay the kill, only that Termux-wake-lock exists as a related source; no command or setting is given for keeping Termux alive.
- **Kind:** reference
- **Branch:** 5.6 Termux and Android Linux
- **Example:** If you start a large `wget` download in Termux and switch to a heavy 3D game, Android may reclaim Termux's RAM, stopping the download mid-file.
- **Common mistakes:** Assuming Termux crashed due to a bug when Android's battery or memory manager terminated it, or expecting background tasks to resume automatically without writing resumable scripts.
- **Check yourself:** When Android kills the Termux app process, do background `tmux` sessions inside Termux survive? (No, the entire app process tree is terminated)
- **Sources:** Android Developers, "Processes and app lifecycle", https://developer.android.com/guide/components/activities/process-lifecycle, 2026; Termux Wiki, "Termux-wake-lock", https://wiki.termux.com/wiki/Termux-wake-lock, 2026.
- **As of:** 2026-11
- **Source check:** partly checked on 2026-11-15: 1 of 2 links opened; the rest block automated browsers
