# D09. LineageOS caprip: install APKs through ADB when GUI installation is restricted
- **Question:** How do I install an APK via ADB on LineageOS 24.0 caprip when GUI installation is restricted (INSTALL_FAILED_USER_RESTRICTED)?
- **Also asked as:** INSTALL_FAILED_USER_RESTRICTED on LineageOS 24.0 caprip; how to install APK via ADB when GUI install is restricted; pm install fails on caprip build
- **Answer:** On the LineageOS 24.0 caprip build, GUI APK installation is restricted and returns INSTALL_FAILED_USER_RESTRICTED even after allowing unknown sources. Use the shell installation path with `adb install -r app.apk`, or as a confirmed local-root alternative run `su` then `pm install -r /sdcard/Download/app.apk`.
- **Problem:** APK installation from Files fails on the reported LineageOS 24.0 caprip build with INSTALL_FAILED_USER_RESTRICTED; current APKs fail even after allowing unknown sources.
- **Symptoms:** INSTALL_FAILED_USER_RESTRICTED; current APKs fail even after allowing unknown sources.
- **Steps:**
  1. Check the user restrictions and capture the installation reason: `adb shell dumpsys user`
  2. `adb logcat | grep -i -E "PackageInstaller|PackageManager|privapp"`
  3. Look for `no_install_unknown_sources` / `no_install_apps`; do not assume all ROM versions share the same bug.
  4. Use the shell installation path: `adb install -r app.apk`
  5. The asker's confirmed local-root alternative was: `su` then `pm install -r /sdcard/Download/app.apk`
  6. Keep the device/build details and sanitized logs for the LineageOS issue tracker. A full ROM reinstall did not solve this report.
- **Verify:** The package installs and launches. If ADB also reports a restriction, stop: the workaround does not apply.
- **Why it works:** The shell path bypassed the failing GUI intent path on this particular build; the precise upstream cause was not established.
- **How we know:** The asker explicitly said GUI workarounds failed and ADB/local-root installation worked; later switching ROM also restored normal operation.
- **Open:** The card says the precise upstream cause was not established, so the restriction may vary by ROM version; step 2 notes not to assume all ROM versions share the same bug.
- **Proof:** The asker explicitly said GUI workarounds failed and ADB/local-root installation worked. Later switching ROM also restored normal operation.
- **Sources:**
  - https://xdaforums.com/posts/90799679/
  - https://xdaforums.com/posts/90799606/
  - https://gitlab.com/LineageOS/issues/android
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90799679/
  - https://xdaforums.com/posts/90799606/
- **Branch:** 5.5 Windows configuration and administration
