# D43. FOSSiBOT F106 Pro: back up and extract the device stock boot image
- **Question:** How do I back up and extract the FOSSiBOT F106 Pro stock boot image using mtkclient?
- **Also asked as:** FOSSiBOT F106 Pro stock boot image backup; mtkclient boot image extraction F106 Pro; read F106 Pro boot partition with mtk.py
- **Answer:** Use mtkclient on a trusted PC to read the device's own boot image instead of trusting a third-party dump: install mtkclient (Windows also needs its documented UsbDk setup, following the project README for dependencies), power off and hold both volume buttons while connecting USB for the BROM path, run `python mtk.py rl backup` to read a full local backup, then inspect the partition table and only if the slot names exist run `python mtk.py r boot_a,vbmeta_a boot_a.img,vbmeta_a.img` to extract; a non-A/B device uses its actual `boot` / `vbmeta` names instead. Keep the backup offline and private, and do not write if access or layout is uncertain.
- **Problem:** The exact F106 Pro stock boot image is needed without trusting a third-party dump.
- **Symptoms:** A device-local partition backup is proposed before rooting.
- **Steps:**
  1. Install mtkclient on a trusted PC; Windows also needs its documented UsbDk setup. Follow the project README for dependencies.
  2. Power off, hold both volume buttons and connect USB for the proposed BROM path. Hardware/firmware support must be verified before any write.
  3. Read a full local backup first: `python mtk.py rl backup`
  4. Inspect the partition table; only if these slot names exist, extract: `python mtk.py r boot_a,vbmeta_a boot_a.img,vbmeta_a.img`. A non-A/B device uses its actual `boot` / `vbmeta` names instead.
  5. Keep the backup offline and private. Bootloader unlocking and Magisk patch/flashing are separate, data-destructive steps; extraction success does not establish an unlock route.
- **Verify:** The read completes, the saved files are nonempty and match the device partition names. Do not write if access or layout is uncertain.
- **Why it works:** A successful read retrieves the device's own image, avoiding a mismatched externally patched one.
- **How we know:** Not recorded in the card.
- **Open:** The card says hardware/firmware support must be verified before any write, and that bootloader unlocking and Magisk patch/flashing are separate, data-destructive steps; extraction success does not establish an unlock route. The card does not record a backup, unlock, or root success, so the verify step is only that the read completes and saved files are nonempty and match the device partition names.
- **Proposed category:** 03-root-roms-recovery; Architect review required before promotion.
- **Proof:** The asker thanked the guide and said they planned to try it after charging; no backup, unlock or root success was reported.
- **Sources:**
  - https://xdaforums.com/posts/90777264/
  - https://github.com/bkerler/mtkclient
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90777264/
- **Branch:** 5.6 Termux and Android Linux
