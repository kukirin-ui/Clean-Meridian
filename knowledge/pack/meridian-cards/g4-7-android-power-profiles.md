# Android power profiles
- **Question:** What is a power profile (foreground, background, idle, deep sleep) and how does it affect battery?
- **Also asked as:** what are Android power states; battery drain foreground background idle; Android power profile explained
- **Answer:** An Android power profile describes the device's power state and the typical current draw of each app while in that state: foreground (app visible and active, highest draw), background (app running but not visible, low draw), idle (app processes queued, very low draw), and deep sleep (CPU off, minimal draw). The system sets these states via the power manager, and apps' battery cost is measured with BatteryStats / Battery Historian, where foreground and background wakeups and network use dominate drain.
- **Problem:** A phone or app seems to drain battery quickly, or a developer wants to measure how much power an app consumes in each state. Symptoms: fast drain while using an app, heat, or unclear per-app battery usage in Settings > Battery.
- **Steps:**
  1. Open Settings > Battery > Battery usage to see per-app foreground/background usage.
  2. Use `adb shell dumpsys batterystats <package>` to inspect wakeups, CPU time, and energy consumption per state.
  3. Use `adb shell dumpsys power` to view current power state (FOREGROUND_APP, BACKGROUND_APP, IDLE, DOZE).
  4. Reduce background drain by restricting battery usage: Settings > Apps > [app] > Battery > Restrict.
  5. For developers, export a trace with `adb shell dumpsys batterystats --hist <package>` and view it in Battery Historian.
- **Verify:** Check Settings > Battery for the app's usage breakdown and confirm reduced drain after restricting background activity; Battery Historian shows energy in µAh per state.
- **Why it works:** Power states map directly to CPU clock, screen, and radio activity, so foreground and network-heavy background work draw the most power while idle and deep sleep draw almost nothing.
- **How we know:** Written by a model from its own knowledge. Not tested, and its sources were not opened.
- **Sources:** Android PowerManager documentation; BatteryStats / Battery Historian
- **Kind:** reference
- **Branch:** 4.7 Energy, sustainability, and resource systems
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
