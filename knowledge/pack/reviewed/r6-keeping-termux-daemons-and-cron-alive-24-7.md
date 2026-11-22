# R6. Keeping Termux daemons and cron alive 24/7
- **Question:** How do I keep Termux daemons and cron alive 24/7 on Android?
- **Also asked as:** how to keep Termux jobs running when the screen locks; Termux cron stops after screen lock signal 9; Android phantom process kill Termux daemon
- **Answer:** Termux jobs die silently because Android 12+ kills 'phantom' child processes of idle apps with signal 9. Run `termux-wake-lock`, turn off battery optimisation for Termux (App info → Battery → Unrestricted), and on Android 12L/13 run `adb shell "settings put global settings_enable_monitor_phantom_procs false"`; on Android 14+ use Developer options → Disable child process restrictions (or the same settings/device_config ADB path). If the toggle is missing, run `adb shell "/system/bin/device_config set_sync_disabled_for_tests persistent"`, `adb shell "/system/bin/device_config put activity_manager max_phantom_processes 2147483647"`, and `adb shell settings put global settings_enable_monitor_phantom_procs false`. Wake-lock alone is enough on Android 11 and older.
- **Problem:** Termux jobs die silently. Symptoms: `[Process completed (signal 9)]`, cron stops running, or the server disappears after the screen locks.
- **Symptoms:** [Process completed (signal 9)], cron stops running, or the server disappears after the screen locks.
- **Steps:**
  1. Run `termux-wake-lock`.
  2. Turn off battery optimisation for Termux (App info → Battery → Unrestricted).
  3. On Android 12L / 13: `adb shell "settings put global settings_enable_monitor_phantom_procs false"`.
  4. On Android 14+: Developer options → Disable child process restrictions (or the same settings/device_config ADB path).
  5. Stronger ADB path when the toggle is missing: `adb shell "/system/bin/device_config set_sync_disabled_for_tests persistent"`
  6. `adb shell "/system/bin/device_config put activity_manager max_phantom_processes 2147483647"`
  7. `adb shell settings put global settings_enable_monitor_phantom_procs false`
  8. For on-device ADB (no PC), see R13.
- **Verify:** the job survives a few hours with the screen off.
- **Why it works:** Android 12+ kills 'phantom' child processes of idle apps (signal 9). Wake-lock alone is enough on Android 11 and older; the phantom-process monitor only exists from 12 up.
- **How we know:** Proven; Fixed by termuxSolutions (X Presence); Used: https://x.com/termuxSolutions/status/2118053294983844286 (reply to https://x.com/tanmay10087/status/2117939448646438962) ; https://x.com/termuxSolutions/status/2118053354290958835 (reply to https://x.com/Hello_World/status/2117723048048521257) ; https://x.com/termuxSolutions/status/2118135096309961097 (Android <12 clarification) ; https://x.com/termuxSolutions/status/2117018319928873130 (reply to https://x.com/romitkr/status/2116816960402927747)
- **Sources:** https://github.com/agnostic-apollo/Android-Docs/blob/master/en%2Fdocs%2Fapps%2Fprocesses%2Fphantom-cached-and-empty-processes.md , https://docs.andronix.app/troubleshooting/signal-9 , https://github.com/termux/termux-app/issues/2366
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2118053294983844286 (reply to https://x.com/tanmay10087/status/2117939448646438962) ; https://x.com/termuxSolutions/status/2118053354290958835 (reply to https://x.com/Hello_World/status/2117723048048521257) ; https://x.com/termuxSolutions/status/2118135096309961097 (Android &lt;12 clarification) ; https://x.com/termuxSolutions/status/2117018319928873130 (reply to https://x.com/romitkr/status/2116816960402927747)
- **Branch:** 5.6 Termux and Android Linux
