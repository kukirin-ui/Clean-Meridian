# P01. Pixel 5 (LineageOS A17) — wrong boot.img, bootloader USB not enumerating
- **Question:** Pixel 5 (LineageOS A17) bootloop after wrong boot.img: bootloader USB not enumerating, `adb devices` blank, `fastboot` says waiting for any device?
- **Also asked as:** Pixel 5 bootloop after flashing wrong boot.img; bootloader USB not enumerating fastboot waiting for any device; adb devices blank Pixel 5 LineageOS bootloop
- **Answer:** The phone is in the bootloader menu but the PC cannot see it over USB, which is why `adb devices` is blank and `fastboot` says “waiting for any device”. Stay in the bootloader menu, try a USB 2.0 port and a different cable, and force the Google USB driver on the unknown device in Device Manager; if that fails, try the menu’s Recovery entry and check `adb devices` from recovery. Once the phone enumerates, flash the original saved boot.img with `fastboot flash boot boot.img` (or `fastboot flash boot_a boot.img` and `fastboot flash boot_b boot.img` for both slots), then `fastboot reboot`.
- **Problem:** Flashed wrong boot.img during APatch attempt, causing a bootloop. Bootloader menu appears but PC sees no device.
- **Symptoms:** Power + Vol Down shows menu (Start, Power off, Barcode, Rescue, Recovery, Restart bootloader). Choosing most options returns to loop. `adb devices` shows blank list. `fastboot` says “waiting for any device”. Different cables/ports/drivers make no difference.
- **Steps:**
  1. Stay in the bootloader menu.
  2. Try USB 2.0 port, different cable, and force Google USB driver on any unknown device in Device Manager while the menu is open.
  3. If still nothing, try the menu’s Recovery entry and check `adb devices` from recovery.
  4. Once the phone enumerates, flash the original saved boot.img: `fastboot flash boot boot.img`
  5. Or both slots: `fastboot flash boot_a boot.img` and `fastboot flash boot_b boot.img`
  6. `fastboot reboot`
  7. If neither bootloader nor recovery USB appears, official factory image path is the remaining option once the phone is seen.
- **Verify:** Phone boots to Lineage home screen after original boot.img is flashed.
- **Why it works:** Wrong boot image is the cause of the loop. Recovery requires the original image to be written, which needs a working USB path in bootloader or recovery.
- **How we know:** Not recorded in the card.
- **Open:** The card does not say which USB 2.0 port or cable specifically works, only that different cables/ports/drivers make no difference. The card does not give a command to confirm the original boot.img path or checksum before flashing.
- **Sources:** XDA post (mrrocketdog), termuxSolutions replies 2026-11-12.
- **Fixed by:** Original boot.img via fastboot once USB enumerates.
- **Used:** UNFILLED
- **Branch:** 11.1 Vocational, operational, and everyday practical knowledge
