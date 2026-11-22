# D20. Kindle tate: move from existing root to the device-specific TWRP path
- **Status: unverified, liked/thanked only**
- **Proposed category:** 03-root-roms-recovery; Architect review required before promotion.
- **Problem:** The Fire HD 7 tate is rooted but still has stock recovery.
- **Symptoms:** Root alone has not installed a recovery or ROM.
- **Steps:**
  1. Confirm **tate** and firmware 7.5.1; do not use otter2 or HD 8.9 files.
  2. Before any bootloader write, follow Hashcode's tate guide for stock partition backups and have a working factory/fastboot cable.
  3. Use that guide's device/firmware-specific second-bootloader and TWRP sequence, then a tate ROM. The imported answer did not contain the exact guide URL, checksums or flash commands; obtain and verify them before proceeding.
- **Why it works:** The second bootloader/recovery path is device-specific and is separate from obtaining root.
- **Verify:** TWRP boots and stock backups can be accessed before any ROM flash.
- **Proof:** The reply was liked. The asker confirmed the preceding root step, not this later bootloader/recovery procedure.
- **Sources:**
  - https://xdaforums.com/posts/90802901/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90802901/
- **Branch:** 5.6 Termux and Android Linux
