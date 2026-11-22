# Find fast-draining apps
- **Question:** Why does my phone battery drain fast, and how can I find the culprit app?
- **Also asked as:** how to find which app is draining my battery; battery drain culprit app; fast battery drain on Android
- **Answer:** Check Settings > Battery and sort by usage to find the top consumer; on Android 10+ use Battery usage > See all battery usage. For a terminal view without root, run `adb shell dumpsys battery` and `adb shell dumpsys deviceidle` (dumpsys needs adb or Meridian Core's helper; it does not work from Termux alone) to inspect battery and Doze state, then review App standby / Doze settings for apps that keep running in the background.
- **Problem:** Phone battery drains quickly; user wants to identify which app or process is responsible. Symptoms: sudden drop in charge, phone heating, apps waking the screen or radio, notifications at odd times, battery percentage falling while screen is off.
- **Symptoms:** Battery percentage drops fast, especially with screen off; phone gets warm; unexpected notifications; apps running in background; battery usage list shows a surprising top consumer.
- **Steps:**
  1. Open Settings > Battery and tap Battery usage or See all battery usage.
  2. Sort by usage percentage and note any app above ~5% that you did not actively use.
  3. Check the app's battery impact over 24 hours and its background activity / restrict background data.
  4. Over adb, run `adb shell dumpsys battery` and `adb shell dumpsys deviceidle` to inspect battery and Doze state (Termux alone cannot run dumpsys).
  5. If an app is the culprit, restrict its background activity in Settings > Apps > [app] > Battery, or uninstall/update it.
  6. On Android 10+, enable Adaptive Battery and Battery Saver if not already on.
  7. Reboot and monitor for one charge cycle to confirm the drain reduced.
- **Verify:** After changes, re-open Settings > Battery and confirm the previously high consumer dropped, or total drain time doubled. Check `dumpsys battery` output again after a full charge cycle.
- **Why it works:** Battery usage stats attribute drain to the process or app holding the wake lock or radio awake; restricting background activity stops repeated wakeups, which is the main cause of fast drain.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Android Settings > Battery usage documentation; Android Doze and App Standby documentation
- **Kind:** fix
- **Branch:** 4.7 Energy, sustainability, and resource systems
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
