# R7. Can this device flash a GSI?
- **Steps:**
  1. Run `adb shell getprop` for `ro.treble.enabled`, `ro.product.cpu.abi`, `ro.vndk.version`, `ro.boot.dynamic_partitions` and `ro.build.ab_update`.
  2. Pick a GSI that matches the architecture (arm64) and the A/B type.
  3. Unlock the bootloader.
  4. `fastboot --disable-verity --disable-verification flash vbmeta vbmeta.img`
  5. Flash the system image.
- **Verify:** the GSI boots. Match the vendor's Android version to the GSI.
- **Source:** https://source.android.com/docs/core/tests/vts/gsi. Reviewed by Architect.
- **Branch:** 5.6 Termux and Android Linux
