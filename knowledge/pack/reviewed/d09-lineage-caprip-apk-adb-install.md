# D09. LineageOS caprip: install APKs through ADB when GUI installation is restricted
- **Status: confirmed-by-asker**
- **Problem:** APK installation from Files fails on the reported LineageOS 24.0 caprip build.
- **Symptoms:** `INSTALL_FAILED_USER_RESTRICTED`; current APKs fail even after allowing unknown sources.
- **Steps:**
  1. Check the user restrictions and capture the installation reason:
     ```sh
     adb shell dumpsys user
     adb logcat | grep -i -E "PackageInstaller|PackageManager|privapp"
     ```
  2. Look for `no_install_unknown_sources` / `no_install_apps`; do not assume all ROM versions share the same bug.
  3. Use the shell installation path:
     ```sh
     adb install -r app.apk
     ```
     The asker's confirmed local-root alternative was:
     ```sh
     su
     pm install -r /sdcard/Download/app.apk
     ```
  4. Keep the device/build details and sanitized logs for the LineageOS issue tracker. A full ROM reinstall did not solve this report.
- **Why it works:** The shell path bypassed the failing GUI intent path on this particular build; the precise upstream cause was not established.
- **Verify:** The package installs and launches. If ADB also reports a restriction, stop: the workaround does not apply.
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
