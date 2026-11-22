# D34. Private DNS Quick Toggle: grant only the required ADB permission
- **Question:** How do I grant WRITE_SECURE_SETTINGS to the Private DNS toggle app via ADB without root?
- **Also asked as:** adb shell pm grant permission private dns toggle; WRITE_SECURE_SETTINGS denied private dns; grant WRITE_SECURE_SETTINGS to app via adb
- **Answer:** The app cannot change Private DNS because it lacks android.permission.WRITE_SECURE_SETTINGS. Grant only that specific permission with `adb shell pm grant ru.karasevm.privatednstoggle android.permission.WRITE_SECURE_SETTINGS`, then disable USB debugging when finished.
- **Problem:** A DNS toggle app needs WRITE_SECURE_SETTINGS without root, and the installed app cannot change Private DNS until the permission is granted.
- **Symptoms:** The installed app cannot change Private DNS until permission is granted.
- **Steps:**
  1. Enable USB debugging and authorize a trusted PC.
  2. Confirm the installed package is the app intended, then grant: `adb shell pm grant ru.karasevm.privatednstoggle android.permission.WRITE_SECURE_SETTINGS`
  3. To undo the grant: `adb shell pm revoke ru.karasevm.privatednstoggle android.permission.WRITE_SECURE_SETTINGS`
  4. Disable debugging when finished. The permission can change secure settings, so grant it only to an app you trust.
- **Verify:** The app changes Private DNS as intended; revocation removes that capability.
- **Why it works:** ADB can grant the specific development permission without flashing firmware or unlocking the bootloader.
- **How we know:** The asker thanked the command; no explicit toggle test was recorded.
- **Open:** The card's own steps say to enable USB debugging and authorize a trusted PC, but no verification of the actual toggle was recorded. The card does not state which Android versions support `pm grant` for WRITE_SECURE_SETTINGS.
- **Proposed category:** 02-termux-android; Architect review required before promotion.
- **Proof:** The asker thanked the command; no explicit toggle test was recorded.
- **Sources:**
  - https://xdaforums.com/posts/90778884/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90778884/
- **Branch:** 5.6 Termux and Android Linux
