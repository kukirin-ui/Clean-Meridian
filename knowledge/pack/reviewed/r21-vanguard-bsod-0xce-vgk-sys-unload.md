# R21. Vanguard BSOD 0xCE in vgk.sys on client exit
- **Problem:** Closing / updating League or Valorant client triggers a BSOD: `DRIVER_UNLOADED_WITHOUT_CANCELLING_PENDING_OPERATIONS (0xCE)` in `vgk.sys`.
- **Symptoms:** Crash when the game client exits or updates; stop code names Riot Vanguard.
- **Steps:**
  1. Settings → Apps → Installed apps → uninstall **Riot Vanguard**.
  2. Reboot.
  3. Open the Riot client so Vanguard reinstalls clean.
  4. Update the motherboard BIOS and chipset drivers.
- **Why it works:** 0xCE means the driver unloaded while work was still pending. A clean Vanguard reinstall clears the bad unload path; BIOS/chipset updates fix related IOMMU/Secure Boot edge cases (see also Vanguard IOMMU notes).
- **Verify:** Exit and update the client without a BSOD.
- **Sources:** Microsoft bug check 0xCE; Riot Vanguard support.
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2116512773136093526
- **Branch:** 5.6 Termux and Android Linux
