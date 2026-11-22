# Android power profiles
- **Question:** What is Android's power profile, and how do I see what drains battery in the foreground, background and idle?
- **Also asked as:** what are Android power states; battery drain foreground background idle; Android power profile explained
- **Answer:** On Android the "power profile" is the device's power_profile.xml: the maker's measured current for each component (screen, CPU clusters and speeds, radios, GPS). BatteryStats multiplies those values by how long each app used each component to estimate per-app drain, which Settings > Battery shows. Apps move between foreground, background, App Standby buckets and Doze (deep idle); to see where power went, use Settings > Battery or a bug report in Battery Historian.
- **Problem:** A phone or app seems to drain battery quickly, or a developer wants to measure how much power an app consumes in each state. Symptoms: fast drain while using an app, heat, or unclear per-app battery usage in Settings > Battery.
- **Steps:**
  1. Open Settings > Battery > Battery usage to see per-app usage, split into foreground and background where the phone shows it.
  2. Over adb: `adb shell dumpsys batterystats <package>` shows that app's wakelocks, CPU time and estimated drain since the last full charge.
  3. `adb shell dumpsys deviceidle` shows whether Doze is active; `adb shell am get-standby-bucket <package>` shows the app's App Standby bucket.
  4. Restrict a draining app: Settings > Apps > [app] > Battery > Restricted.
  5. For a timeline, reset the stats (`adb shell dumpsys batterystats --reset`), use the phone, take `adb bugreport bugreport.zip` and open it in Battery Historian.
- **Verify:** After restricting the app, Settings > Battery shows less background use for it over the next day; Battery Historian shows its wakelocks and jobs dropping.
- **Why it works:** BatteryStats records per-app use of each component, and the power profile turns that use into estimated mAh; Doze and App Standby limit background work, so restricting an app cuts what it can do there.
- **How we know:** Written by a model from its own knowledge, then corrected by Claude (2026-11-22) against Android's power profile and BatteryStats documentation. Not measured on a phone.
- **Sources:** Android Open Source Project, Power profiles (power_profile.xml); Android developers, Profile battery usage with Batterystats and Battery Historian; Optimize for Doze and App Standby
- **Kind:** reference
- **Branch:** 4.7 Energy, sustainability, and resource systems
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
