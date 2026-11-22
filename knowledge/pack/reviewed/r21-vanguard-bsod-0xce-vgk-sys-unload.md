# R21. Vanguard BSOD 0xCE in vgk.sys on client exit
- **Question:** How do I fix the Vanguard BSOD 0xCE in vgk.sys when closing or updating the League or Valorant client?
- **Also asked as:** Vanguard BSOD 0xCE vgk.sys; DRIVER_UNLOADED_WITHOUT_CANCELLING_PENDING_OPERATIONS 0xCE League of Legends; Riot Vanguard crash on client exit update
- **Answer:** Uninstall Riot Vanguard, reboot, then reopen the Riot client so Vanguard reinstalls clean, and update the motherboard BIOS and chipset drivers to fix the 0xCE unload crash on client exit or update.
- **Problem:** Closing or updating the League or Valorant client triggers a BSOD: DRIVER_UNLOADED_WITHOUT_CANCELLING_PENDING_OPERATIONS (0xCE) in vgk.sys.
- **Symptoms:** Crash when the game client exits or updates; stop code names Riot Vanguard.
- **Steps:**
  1. Settings → Apps → Installed apps → uninstall Riot Vanguard.
  2. Reboot.
  3. Open the Riot client so Vanguard reinstalls clean.
  4. Update the motherboard BIOS and chipset drivers.
- **Verify:** Exit and update the client without a BSOD.
- **Why it works:** 0xCE means the driver unloaded while work was still pending. A clean Vanguard reinstall clears the bad unload path; BIOS/chipset updates fix related IOMMU/Secure Boot edge cases (see also Vanguard IOMMU notes).
- **How we know:** Proven; Fixed by termuxSolutions (X Presence); Used https://x.com/termuxSolutions/status/2116512773136093526
- **Sources:** Microsoft bug check 0xCE; Riot Vanguard support.
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2116512773136093526
- **Branch:** 5.6 Termux and Android Linux
