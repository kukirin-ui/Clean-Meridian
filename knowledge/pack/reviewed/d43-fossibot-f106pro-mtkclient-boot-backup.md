# D43. FOSSiBOT F106 Pro: back up and extract the device stock boot image
- **Status: unverified, liked/thanked only**
- **Proposed category:** 03-root-roms-recovery; Architect review required before promotion.
- **Problem:** The exact F106 Pro stock boot image is needed without trusting a third-party dump.
- **Symptoms:** A device-local partition backup is proposed before rooting.
- **Steps:**
  1. Install mtkclient on a trusted PC; Windows also needs its documented UsbDk setup. Follow the project README for dependencies.
  2. Power off, hold both volume buttons and connect USB for the proposed BROM path. Hardware/firmware support must be verified before any write.
  3. Read a full local backup first:
     ```sh
     python mtk.py rl backup
     ```
  4. Inspect the partition table; only if these slot names exist, extract:
     ```sh
     python mtk.py r boot_a,vbmeta_a boot_a.img,vbmeta_a.img
     ```
     A non-A/B device uses its actual `boot` / `vbmeta` names instead.
  5. Keep the backup offline and private. Bootloader unlocking and Magisk patch/flashing are separate, data-destructive steps; extraction success does not establish an unlock route.
- **Why it works:** A successful read retrieves the device's own image, avoiding a mismatched externally patched one.
- **Verify:** The read completes, the saved files are nonempty and match the device partition names. Do not write if access or layout is uncertain.
- **Proof:** The asker thanked the guide and said they planned to try it after charging; no backup, unlock or root success was reported.
- **Sources:**
  - https://xdaforums.com/posts/90777264/
  - https://github.com/bkerler/mtkclient
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90777264/
- **Branch:** 5.6 Termux and Android Linux
