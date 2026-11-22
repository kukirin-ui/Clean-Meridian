# O01. OnePlus 13 PJZ110 (ColorOS 17) — abl blocks Fastboot, restore with 16.0.10.600 abl
- **Question:** How do I restore Fastboot on OnePlus 13 PJZ110 (ColorOS 17) using 16.0.10.600 abl?
- **Also asked as:** OnePlus 13 PJZ110 ColorOS 17 fastboot not working; fastboot reboot bootloader fails after ColorOS 17; restore fastboot on OnePlus 13 PJZ110 16.0.10.600 abl
- **Answer:** On OnePlus 13 PJZ110 with ColorOS 17, normal Fastboot is blocked by the 17 abl, so only FastbootD works. Flash the 16.0.10.600 Global abl.img to both slots with FastbootD: `fastboot flash abl_a abl.img`, `fastboot flash abl_b abl.img`, then `fastboot reboot`. After that `adb reboot bootloader` should stay in normal bootloader mode, confirmed by `fastboot devices`.
- **Problem:** After ColorOS / OxygenOS 17, normal bootloader Fastboot is gone; only FastbootD works. `adb reboot bootloader` shows FASTBOOT briefly then reboots; FastbootD (`adb reboot fastboot`) still answers. 17 abl is the blocker.
- **Symptoms:** `adb reboot bootloader` shows FASTBOOT briefly then reboots. FastbootD (`adb reboot fastboot`) still answers. 17 abl is the blocker.
- **Steps:**
  1. Enter FastbootD.
  2. Flash abl from OxygenOS / ColorOS 16.0.10.600 Global (PJZ110 package) to both slots: `fastboot flash abl_a abl.img`
  3. Flash abl to the second slot: `fastboot flash abl_b abl.img`
  4. Reboot: `fastboot reboot`
  5. Test `adb reboot bootloader`. If it stays, finish the rest of the 16.0.10.600 package from normal Fastboot if needed.
  6. Do not mix 17 abl with 16 early-boot partitions. ARB index is the same (1), so the 16 abl does not trip the fuse.
- **Verify:** `fastboot devices` sees the phone in normal bootloader mode after the abl flash.
- **Why it works:** 17 abl on PJZ110 (especially converted CN) exits Fastboot after ~0.5 s. 16.0.10.600 abl restores normal Fastboot. Multiple reports + SuperHybrid / GlobalCOS flashers pin this abl. ARB index is the same (1), so the 16 abl does not trip the fuse.
- **How we know:** Multiple reports + SuperHybrid / GlobalCOS flashers pin this abl; Fixed by: 16.0.10.600 Global abl via FastbootD; Used: UNFILLED.
- **Sources:** XDA threads (Shaqqy, romelnyk, peeler8467, nguyenlucky), DroidWin “Cannot Enter Fastboot Mode on ColorOS 17”, SourceForge oneplus13(PJZ110) flashers, termuxSolutions replies 2026-11-12.
- **Fixed by:** 16.0.10.600 Global abl via FastbootD.
- **Used:** UNFILLED
- **Branch:** 11.1 Vocational, operational, and everyday practical knowledge
