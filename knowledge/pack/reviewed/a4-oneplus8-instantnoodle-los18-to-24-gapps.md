# A4. OnePlus 8 (instantnoodle) LineageOS 18 -> 24 with GApps, no wipe
- **Problem:** a big version jump on an old LOS install.
- **Key fact:** instantnoodle is `ships_fw: true`. The LOS zip contains the firmware (xbl and others from OOS 13.1.0.593), so don't flash firmware or xbl by hand. A wrong xbl (DDR4 vs LP5) is the only real brick risk, and the zip handles it for you.
- **Steps:**
  1. Back up.
  2. `adb -d reboot sideload`, then `adb -d sideload lineage-24.0-*.zip`
  3. Before the first boot, sideload MindTheGapps 17.0.0-arm64.
- **Verify:** the phone boots, and data and apps are still there.
- **Caveat:** switching GApps packages (e.g. OpenGApps to MindTheGapps) without a wipe may not go smoothly. LOS 24.0 is Android 17.
- **Sources:** https://wiki.lineageos.org/devices/instantnoodle/upgrade/variant1 , https://github.com/LineageOS/android_device_oneplus_instantnoodle/blob/lineage-24.0/proprietary-firmware.txt , https://wiki.lineageos.org/gapps/
- **Fixed by:** Architect (source-verified review)
- **Used:** https://xdaforums.com/t/upgrade-lineageos-from-version-18-to-24-on-instantnoodle.4807137/
- **Branch:** 11.2 Transport, logistics, and maritime systems

## XDA import evidence (2026-11-05)
- **Proof:** liked only; no asker-confirmed upgrade. The upgrade answer received the asker's Like. This adds a usage link to the existing source-verified card, not proof the six-version upgrade was performed.
- **Sources:** https://xdaforums.com/posts/90801326/
- **Used:** https://xdaforums.com/posts/90801326/
- **Fixed by:** termuxSolutions (XDA); existing source-review attribution above is retained.
