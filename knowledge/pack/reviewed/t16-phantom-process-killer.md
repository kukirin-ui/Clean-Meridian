# T16. Termux job dies with signal 9 (Android phantom process killer)
- **Question:** How do I stop Termux jobs from being killed with signal 9 (Android phantom process killer)?
- **Also asked as:** Termux job killed with signal 9; Android phantom process killer; signal 9 Termux build killed
- **Answer:** Android kills long-running Termux jobs with SIGKILL (signal 9) because it limits background child processes to 32 by default. On Android 14+ turn on Developer options > "Disable child process restrictions"; on Android 12-13 run `adb shell settings put global settings_enable_monitor_phantom_procs false`; and set Termux battery to Unrestricted and run `termux-wake-lock` for long jobs.
- **Problem:** Long builds, servers or models in Termux are killed after a while.
- **Symptoms:** [Process completed (signal 9) - press Enter], often on Android 12+ with several child processes.
- **Steps:**
  1. Android 14+: Developer options > "Disable child process restrictions" on.
  2. Android 12-13: with adb (Meridian Core or a PC): `adb shell settings put global settings_enable_monitor_phantom_procs false`.
  3. Termux battery: Unrestricted; keep a wake lock for long jobs: `termux-wake-lock`.
- **Verify:** `adb shell settings get global settings_enable_monitor_phantom_procs` prints false, and the job survives.
- **Why it works:** Android limits background child processes (32 by default) and kills the rest with SIGKILL.
- **How we know:** Not recorded in the card.
- **Sources:** Android 12 phantom process documentation; Parallel auto-fix rule (signal 9); see also R6.
- **Fixed by:** Meridian Family 2.4.3 (from Parallel's fix rules)
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
