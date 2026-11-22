# D38. TWRP: flash a model-matched kernel ZIP without a microSD card
- **Question:** How do I flash a model-matched kernel ZIP in TWRP without a microSD card?
- **Also asked as:** TWRP flash kernel without microSD; flash kernel ZIP internal storage TWRP; adb sideload kernel.zip TWRP no SD card
- **Answer:** TWRP does not require a microSD card: copy the kernel ZIP to internal storage, choose Install, select it and swipe; if internal storage cannot be read, use Advanced > ADB Sideload with `adb sideload kernel.zip`. Verify by rebooting and confirming the device boots the intended kernel, keeping the Boot backup until tested.
- **Problem:** A kernel package needs flashing but no microSD card is available; the user assumes TWRP requires removable storage.
- **Steps:**
  1. Verify the kernel targets the exact model; Samsung A125F and A127F are not interchangeable.
  2. In TWRP back up Boot and, if present, DTBO.
  3. Copy the kernel ZIP to internal storage, choose Install, select it and swipe. For an actual boot image use Install Image and choose Boot only when the device/kernel guide says it is the correct target.
  4. If internal storage cannot be read, use Advanced > ADB Sideload for a ZIP: `adb sideload kernel.zip`
  5. Reboot and restore the Boot backup if the compatible kernel fails. A raw image is not an ADB sideload ZIP.
- **Verify:** The device boots the intended kernel; keep the backup until tested.
- **Why it works:** TWRP can install from internal storage or stream a ZIP via sideload; removable storage is not mandatory.
- **How we know:** The asker called the tutorial useful and thanked it, but did not explicitly confirm a successful flash.
- **Proposed category:** 03-root-roms-recovery; Architect review required before promotion.
- **Proof:** The asker called the tutorial useful and thanked it, but did not explicitly confirm a successful flash.
- **Sources:**
  - https://xdaforums.com/posts/90778052/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90778052/
- **Branch:** 5.6 Termux and Android Linux
