# D06. Gree G3S: install the tested source-built kernel
- **Question:** How do I install the tested source-built kernel on the Gree G3S (G0335D)?
- **Also asked as:** Gree G3S kernel v1.0 AnyKernel3 flash; G0335D kernel backlight display touch fix; Gree G3S install tested source-built kernel
- **Answer:** Flash the G0335D / Gree G3S release v1.0 kernel image `G0335D-kernel-v1.0-AnyKernel3.zip` via TWRP after backing up Boot; it includes the device-specific backlight and touch fixes and keeps the ROM ramdisk through AnyKernel3. If boot fails, restore the Boot backup.
- **Problem:** G0335D kernel bring-up lacks working backlight, display or touch.
- **Symptoms:** The stock-derived device needs its own backlight GPIO handling and Synaptics DT parsing fallback.
- **Steps:**
  1. Use only the G0335D / Gree G3S release linked below, not another msm8996 phone's image.
  2. Boot TWRP and back up Boot.
  3. Flash `G0335D-kernel-v1.0-AnyKernel3.zip`, then reboot.
  4. If boot fails, restore the Boot backup. Wi-Fi, camera, audio, Bluetooth and fingerprint were not tested in this report.
- **Verify:** Boot, backlight, display and touch work on the device; do not infer that untested peripherals work.
- **Why it works:** The published kernel includes the device-specific backlight and touch fixes and retains the ROM ramdisk through AnyKernel3.
- **How we know:** The author reports these four functions tested on-device; the post also received an external Like. Fixed by termuxSolutions (XDA). Used: https://xdaforums.com/posts/90803457/
- **Open:** Wi-Fi, camera, audio, Bluetooth and fingerprint were not tested in this report. Use only the G0335D / Gree G3S release linked below, not another msm8996 phone's image.
- **Proof:** The author reports these four functions tested on-device; the post also received an external Like.
- **Sources:**
  - https://xdaforums.com/posts/90803457/
  - https://github.com/kukirin-ui/android_kernel_gree_g0335d/releases/tag/v1.0
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90803457/
- **Branch:** 5.6 Termux and Android Linux
