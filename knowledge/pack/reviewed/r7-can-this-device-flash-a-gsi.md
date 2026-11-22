# R7. Can this device flash a GSI?
- **Question:** Can this device flash a GSI?
- **Also asked as:** Can I flash a GSI on this phone?; Is my device GSI-flashable?; How to check if my Android device supports GSI flashing
- **Answer:** Check the device properties with `adb shell getprop` for `ro.treble.enabled`, `ro.product.cpu.abi`, `ro.vndk.version`, `ro.boot.dynamic_partitions` and `ro.build.ab_update`, then pick a GSI matching the arm64 architecture and A/B type, unlock the bootloader, and flash with `fastboot --disable-verity --disable-verification flash vbmeta vbmeta.img` before flashing the system image.
- **Problem:** The user wants to know whether their device can flash a GSI and how to do it.
- **Steps:**
  1. Run `adb shell getprop` for `ro.treble.enabled`, `ro.product.cpu.abi`, `ro.vndk.version`, `ro.boot.dynamic_partitions` and `ro.build.ab_update`.
  2. Pick a GSI that matches the architecture (arm64) and the A/B type.
  3. Unlock the bootloader.
  4. `fastboot --disable-verity --disable-verification flash vbmeta vbmeta.img`
  5. Flash the system image.
- **Verify:** the GSI boots. Match the vendor's Android version to the GSI.
- **Why it works:** The card lists the required properties and the fastboot command to disable verity and verification before flashing the system image.
- **How we know:** Not recorded in the card.
- **Source:** https://source.android.com/docs/core/tests/vts/gsi. Reviewed by Architect.
- **Branch:** 5.6 Termux and Android Linux
