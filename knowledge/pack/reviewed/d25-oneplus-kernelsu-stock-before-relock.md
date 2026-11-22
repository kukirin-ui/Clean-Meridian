# D25. KernelSU OnePlus stock restore before bootloader relocking
- **Question:** How do I restore stock and relock the bootloader on a rooted OnePlus after KernelSU before relocking?
- **Also asked as:** how to restore stock after KernelSU on OnePlus before relocking bootloader; fastboot flash init_boot.img OnePlus stock restore; relock bootloader after rooting OnePlus stock firmware
- **Answer:** Relocking the bootloader while boot or other verified partitions are modified can prevent boot, so first remove KernelSU modules and reboot, then flash the stock init_boot.img (and boot.img if needed) from the exact matching OTA package for your region/build using `fastboot flash init_boot_a init_boot.img` and `fastboot flash init_boot_b init_boot.img`, restoring any other changed partitions from stock, and only after the whole device is verified stock and matching its original region run `adb reboot bootloader` then `fastboot flashing lock`.
- **Problem:** A rooted OnePlus is to be returned to stock and relocked; relocking while boot or other verified partitions are modified can prevent boot.
- **Symptoms:** Relocking while boot or other verified partitions are modified can prevent boot.
- **Steps:**
  1. Back up data. Relocking wipes it. Remove KernelSU modules and reboot.
  2. Obtain the full OTA for the exact current region/build, extract stock `init_boot.img` from payload.bin; GKI-mode root can also require stock `boot.img`.
  3. In real bootloader fastboot, restore the root-modified slots from that exact package: `fastboot flash init_boot_a init_boot.img` and `fastboot flash init_boot_b init_boot.img`.
  4. Restore `boot_a`/`boot_b` too if the root method modified them. Do not run these commands on a different partition layout.
  5. Restore any other partitions your guide changed (custom recovery, vbmeta or bootloader images) from matching stock. Boot Android first and confirm KernelSU is no longer installed.
  6. Only once the entire device is verified stock and matching its original region, use `adb reboot bootloader` and `fastboot flashing lock`.
  7. Confirm on-device and expect a wipe. If any stock/region requirement is uncertain, do not relock.
- **Verify:** Stock Android boots normally before and after relock; no modified verified images remain.
- **Why it works:** Relocking is safe only for a firmware state the device can verify; uninstalling a manager app is not enough.
- **How we know:** Not recorded in the card.
- **Proposed category:** 03-root-roms-recovery; Architect review required before promotion.
- **Proof:** The asker thanked the explanation but asked for a simpler route; no completed stock restore/relock was reported.
- **Sources:**
  - https://xdaforums.com/posts/90782452/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90782452/
- **Branch:** 5.6 Termux and Android Linux
