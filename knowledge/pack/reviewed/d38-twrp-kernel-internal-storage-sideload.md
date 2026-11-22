# D38. TWRP: flash a model-matched kernel ZIP without a microSD card
- **Status: unverified, liked/thanked only**
- **Proposed category:** 03-root-roms-recovery; Architect review required before promotion.
- **Problem:** A kernel package needs flashing but no microSD card is available.
- **Symptoms:** The user assumes TWRP requires removable storage.
- **Steps:**
  1. Verify the kernel targets the exact model; Samsung A125F and A127F are not interchangeable.
  2. In TWRP back up Boot and, if present, DTBO.
  3. Copy the kernel ZIP to internal storage, choose Install, select it and swipe. For an actual boot image use Install Image and choose Boot only when the device/kernel guide says it is the correct target.
  4. If internal storage cannot be read, use Advanced > ADB Sideload for a **ZIP**:
     ```sh
     adb sideload kernel.zip
     ```
  5. Reboot and restore the Boot backup if the compatible kernel fails. A raw image is not an ADB sideload ZIP.
- **Why it works:** TWRP can install from internal storage or stream a ZIP via sideload; removable storage is not mandatory.
- **Verify:** The device boots the intended kernel; keep the backup until tested.
- **Proof:** The asker called the tutorial useful and thanked it, but did not explicitly confirm a successful flash.
- **Sources:**
  - https://xdaforums.com/posts/90778052/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90778052/
- **Branch:** 5.6 Termux and Android Linux
