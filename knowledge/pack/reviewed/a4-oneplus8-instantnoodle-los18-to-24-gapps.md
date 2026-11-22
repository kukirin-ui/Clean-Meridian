# A4. OnePlus 8 (instantnoodle) LineageOS 18 -> 24 with GApps, no wipe
- **Question:** How do I upgrade LineageOS 18 to 24 on OnePlus 8 (instantnoodle) with GApps and no wipe?
- **Also asked as:** upgrade LineageOS 18 to 24 on OnePlus 8 instantnoodle; flash LineageOS 24.0 without wiping data; MindTheGapps 17.0.0-arm64 sideload instantnoodle
- **Answer:** On instantnoodle, `ships_fw: true`, so the LOS 24.0 zip already contains the OOS 13.1.0.593 firmware (xbl and others); do not flash firmware or xbl by hand, since a wrong xbl (DDR4 vs LP5) is the only real brick risk and the zip handles it. Back up, then reboot to sideload with `adb -d reboot sideload` and flash `adb -d sideload lineage-24.0-*.zip`, and before the first boot sideload MindTheGapps 17.0.0-arm64. Note that switching GApps packages (e.g. OpenGApps to MindTheGapps) without a wipe may not go smoothly, and LOS 24.0 is Android 17.
- **Problem:** A big version jump on an old LOS install (LineageOS 18 to 24) on OnePlus 8 instantnoodle with GApps and no wipe.
- **Steps:**
  1. Back up.
  2. `adb -d reboot sideload`
  3. `adb -d sideload lineage-24.0-*.zip`
  4. Before the first boot, sideload MindTheGapps 17.0.0-arm64.
- **Verify:** The phone boots, and data and apps are still there.
- **Why it works:** instantnoodle is `ships_fw: true`, so the LOS zip contains the firmware (xbl and others from OOS 13.1.0.593) and handles the xbl DDR4 vs LP5 risk automatically; sideloading the LOS zip plus MindTheGapps 17.0.0-arm64 before the first boot performs the upgrade without a wipe.
- **How we know:** Source-verified review by Architect; XDA import evidence shows the upgrade answer received the asker's Like (liked only; no asker-confirmed upgrade).
- **Open:** The card says the upgrade was source-verified but the XDA import evidence only shows a liked answer with no asker-confirmed upgrade, so the six-version upgrade itself is not proven. The card does not give a specific command or setting for backing up, only the step 'Back up.'
- **Sources:** https://wiki.lineageos.org/devices/instantnoodle/upgrade/variant1 , https://github.com/LineageOS/android_device_oneplus_instantnoodle/blob/lineage-24.0/proprietary-firmware.txt , https://wiki.lineageos.org/gapps/
- **Fixed by:** Architect (source-verified review)
- **Used:** https://xdaforums.com/t/upgrade-lineageos-from-version-18-to-24-on-instantnoodle.4807137/
- **Branch:** 11.2 Transport, logistics, and maritime systems

## XDA import evidence (2026-11-05)
- **Proof:** liked only; no asker-confirmed upgrade. The upgrade answer received the asker's Like. This adds a usage link to the existing source-verified card, not proof the six-version upgrade was performed.
- **Sources:** https://xdaforums.com/posts/90801326/
- **Used:** https://xdaforums.com/posts/90801326/
- **Fixed by:** termuxSolutions (XDA); existing source-review attribution above is retained.
