# O01. OnePlus 13 PJZ110 (ColorOS 17) — abl blocks Fastboot, restore with 16.0.10.600 abl
- **Problem:** After ColorOS / OxygenOS 17, normal bootloader Fastboot is gone. Only FastbootD works. Need to restore Fastboot or flash safely.
- **Symptoms:** `adb reboot bootloader` shows FASTBOOT briefly then reboots. FastbootD (`adb reboot fastboot`) still answers. 17 abl is the blocker.
- **Steps:**
  1. Enter FastbootD.
  2. Flash abl from OxygenOS / ColorOS **16.0.10.600 Global** (PJZ110 package) to both slots:
     ```
     fastboot flash abl_a abl.img
     fastboot flash abl_b abl.img
     fastboot reboot
     ```
  3. Test `adb reboot bootloader`. If it stays, finish the rest of the 16.0.10.600 package from normal Fastboot if needed.
  4. Do not mix 17 abl with 16 early-boot partitions. ARB index is the same (1), so the 16 abl does not trip the fuse.
- **Why it works:** 17 abl on PJZ110 (especially converted CN) exits Fastboot after ~0.5 s. 16.0.10.600 abl restores normal Fastboot. Multiple reports + SuperHybrid / GlobalCOS flashers pin this abl.
- **Verify:** `fastboot devices` sees the phone in normal bootloader mode after the abl flash.
- **Sources:** XDA threads (Shaqqy, romelnyk, peeler8467, nguyenlucky), DroidWin “Cannot Enter Fastboot Mode on ColorOS 17”, SourceForge oneplus13(PJZ110) flashers, termuxSolutions replies 2026-11-12.
- **Fixed by:** 16.0.10.600 Global abl via FastbootD.
- **Used:** UNFILLED
