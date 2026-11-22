# D34. Private DNS Quick Toggle: grant only the required ADB permission
- **Status: unverified, liked/thanked only**
- **Proposed category:** 02-termux-android; Architect review required before promotion.
- **Problem:** A DNS toggle app needs WRITE_SECURE_SETTINGS without root.
- **Symptoms:** The installed app cannot change Private DNS until permission is granted.
- **Steps:**
  1. Enable USB debugging and authorize a trusted PC.
  2. Confirm the installed package is the app intended, then grant:
     ```sh
     adb shell pm grant ru.karasevm.privatednstoggle android.permission.WRITE_SECURE_SETTINGS
     ```
  3. To undo the grant:
     ```sh
     adb shell pm revoke ru.karasevm.privatednstoggle android.permission.WRITE_SECURE_SETTINGS
     ```
  4. Disable debugging when finished. The permission can change secure settings, so grant it only to an app you trust.
- **Why it works:** ADB can grant the specific development permission without flashing firmware or unlocking the bootloader.
- **Verify:** The app changes Private DNS as intended; revocation removes that capability.
- **Proof:** The asker thanked the command; no explicit toggle test was recorded.
- **Sources:**
  - https://xdaforums.com/posts/90778884/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90778884/
- **Branch:** 5.6 Termux and Android Linux
