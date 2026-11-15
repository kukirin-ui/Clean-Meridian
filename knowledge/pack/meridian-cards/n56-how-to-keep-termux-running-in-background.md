# How to keep Termux running in background
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Problem:** Android suspends the CPU or closes background processes while you run long tasks in Termux.
- **Steps:**
  1. Acquire a partial wake lock by running `termux-wake-lock` or tapping Acquire wakelock in the Termux notification.
  2. Run long tasks inside `tmux` (`pkg install tmux`, `tmux new -s job`) and write output to disk (`tee job.log`) so progress is saved if interrupted.
  3. Open Android Settings, go to Apps, select Termux, tap Battery, and choose Unrestricted so Android's battery saver does not aggressively throttle it.
  4. Release the wake lock with `termux-wake-unlock` when finished to save battery.
- **Why it works:** A wake lock keeps the CPU awake when the screen turns off, and `tmux` preserves your shell across terminal disconnects. However, Android's low-memory killer can still terminate the Termux process if RAM runs out.
- **Stop when:** The Termux notification shows `(wake lock held)` and your task runs with the screen off.
- **Common mistakes:** Assuming `tmux` or `termux-wake-lock` makes a process immune to Android force-stops, reboots, or out-of-memory kills.
- **Sources:** Termux Wiki, "Termux-wake-lock", https://wiki.termux.com/wiki/Termux-wake-lock, 2026; Android Developers, "Processes and app lifecycle", https://developer.android.com/guide/components/activities/process-lifecycle, 2026.
- **As of:** 2026-11
- **Source check:** partly checked on 2026-11-15: 1 of 2 links opened; the rest block automated browsers
- **Area:** termux
