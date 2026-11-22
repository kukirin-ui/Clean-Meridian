# D20. Kindle tate: move from existing root to the device-specific TWRP path
- **Question:** How do I move my rooted Fire HD 7 tate from stock recovery to the device-specific TWRP path?
- **Also asked as:** Kindle tate rooted but stock recovery; Fire HD 7 tate move to TWRP; tate bootloader recovery flash
- **Answer:** The Fire HD 7 tate is rooted but still has stock recovery, so root alone has not installed a recovery or ROM. Follow Hashcode's tate guide for stock partition backups and the device/firmware-specific second-bootloader and TWRP sequence, then flash a tate ROM; confirm tate and firmware 7.5.1 and do not use otter2 or HD 8.9 files.
- **Problem:** The Fire HD 7 tate is rooted but still has stock recovery.
- **Symptoms:** Root alone has not installed a recovery or ROM.
- **Steps:**
  1. Confirm tate and firmware 7.5.1; do not use otter2 or HD 8.9 files.
  2. Before any bootloader write, follow Hashcode's tate guide for stock partition backups and have a working factory/fastboot cable.
  3. Use that guide's device/firmware-specific second-bootloader and TWRP sequence, then a tate ROM.
- **Verify:** TWRP boots and stock backups can be accessed before any ROM flash.
- **Why it works:** The second bootloader/recovery path is device-specific and is separate from obtaining root.
- **How we know:** Not recorded in the card.
- **Open:** The card says the imported answer did not contain the exact guide URL, checksums or flash commands, so the guide URL must be obtained and verified before proceeding. The card's source is a single XDA post and the procedure is marked unverified, so the exact second-bootloader/TWRP flash commands should be checked against that guide before flashing.
- **Proposed category:** 03-root-roms-recovery; Architect review required before promotion.
- **Proof:** The reply was liked. The asker confirmed the preceding root step, not this later bootloader/recovery procedure.
- **Sources:**
  - https://xdaforums.com/posts/90802901/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90802901/
- **Branch:** 5.6 Termux and Android Linux
