# A3. Android app stops getting UDP broadcasts over Wi-Fi when the screen is locked
- **Question:** Why does my Android app stop receiving UDP broadcasts over Wi-Fi when the screen is locked, and how do I diagnose it?
- **Also asked as:** Android app stops receiving UDP broadcasts over Wi-Fi when screen is locked; UDP broadcast not received while screen off Android; MulticastLock not working Wi-Fi suspend optimizations Android
- **Answer:** Broadcasts stop because when the screen turns off, ClientModeImpl enables Wi-Fi suspend optimizations via setSuspendOptimizationsNative (gated by config_wifiSuspendOptimizationsEnabled), and the vendor driver can then filter broadcasts, e.g. Qualcomm qcacld-3.0 PMO_HW_FILTER_NON_ARP_BC. Since Android 12 the high-perf WifiLock no longer disables suspend optimizations (Android 10/11 did, via CMD_SET_HIGH_PERF_MODE); it now only turns off 802.11 power save. Diagnose with `adb shell dumpsys wifi | grep mSuspendOptNeedsDisabled`, enable verbose Wi-Fi logging and watch the `WifiClientModeImpl` logcat tag, and run `adb shell dumpsys network_stack` looking under "APF packet counters:" (shown only when APF has data access, and only non-zero counters appear); with a MulticastLock held, the APF broadcast-drop rules shouldn't be present.
- **Problem:** broadcasts stop arriving while the screen is off, even with a MulticastLock.
- **Symptoms:** broadcasts stop arriving while the screen is off, even with a MulticastLock.
- **Steps:**
  1. `adb shell dumpsys wifi | grep mSuspendOptNeedsDisabled`
  2. Turn on verbose Wi-Fi logging and watch the `WifiClientModeImpl` logcat tag.
  3. Run `adb shell dumpsys network_stack` and look under "APF packet counters:" (shown only when APF has data access, and only non-zero counters appear). With a MulticastLock held, the APF broadcast-drop rules shouldn't be present.
- **Verify:** With a MulticastLock held, the APF broadcast-drop rules shouldn't be present; APF packet counters shown under "APF packet counters:" in `adb shell dumpsys network_stack` should be non-zero only when APF has data access.
- **Why it works:** When the screen turns off, ClientModeImpl enables Wi-Fi suspend optimizations via setSuspendOptimizationsNative (gated by config_wifiSuspendOptimizationsEnabled); the vendor driver can then filter broadcasts, e.g. Qualcomm qcacld-3.0 PMO_HW_FILTER_NON_ARP_BC. Since Android 12 the high-perf WifiLock no longer disables suspend optimizations (Android 10/11 did, via CMD_SET_HIGH_PERF_MODE); it now only turns off 802.11 power save.
- **How we know:** Architect (source-verified review); Used: https://xdaforums.com/t/android-app-stops-receiving-or-processing-udp-data-over-wi-fi-when-screen-is-locked.4805870/ ; XDA import evidence (2026-11-05): Proof: thanked/liked only; no confirmed workaround. termuxSolutions (XDA); existing source-review attribution above is retained.
- **Sources:** https://android.googlesource.com/platform/packages/modules/Wifi/+/refs/heads/android13-release/service/java/com/android/server/wifi/ClientModeImpl.java; https://android.googlesource.com/platform/packages/modules/Wifi/+/refs/heads/android13-release/service/java/com/android/server/wifi/WifiLockManager.java; https://android.googlesource.com/platform/packages/modules/NetworkStack/+/refs/heads/android13-release/src/android/net/apf/ApfFilter.java; https://xdaforums.com/t/android-app-stops-receiving-or-processing-udp-data-over-wi-fi-when-screen-is-locked.4805870/; https://xdaforums.com/posts/90802903/; https://xdaforums.com/posts/90801324/
- **Open:** The card does not record a confirmed workaround, so no fix command is given; check `adb shell dumpsys wifi | grep mSuspendOptNeedsDisabled` and `adb shell dumpsys network_stack` for APF packet counters.
- **Fixed by:** Architect (source-verified review)
- **Used:** https://xdaforums.com/t/android-app-stops-receiving-or-processing-udp-data-over-wi-fi-when-screen-is-locked.4805870/
- **Branch:** 5.5 Windows configuration and administration

## XDA import evidence (2026-11-05)
- **Proof:** thanked/liked only; no confirmed workaround. The asker thanked the diagnosis and external users liked the follow-up. No app/API or access-point workaround was confirmed in the supplied follow-ups; the existing Architect source verification is unchanged.
- **Sources:** https://xdaforums.com/posts/90802903/ ; https://xdaforums.com/posts/90801324/
- **Used:** https://xdaforums.com/posts/90802903/ ; https://xdaforums.com/posts/90801324/
- **Fixed by:** termuxSolutions (XDA); existing source-review attribution above is retained.
