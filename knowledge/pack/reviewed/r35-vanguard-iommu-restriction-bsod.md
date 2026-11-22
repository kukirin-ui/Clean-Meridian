# R35. Vanguard IOMMU restriction → BSOD (not a fried motherboard)
- **Question:** How do I fix the BSOD after enabling Vanguard IOMMU/Secure Boot restrictions?
- **Also asked as:** Vanguard BSOD after enabling IOMMU/Secure Boot; DRIVER_VERIFIER_DMA_VIOLATION after BIOS update; Valorant won't launch, BSOD on Windows startup with IOMMU on
- **Answer:** The BSOD is a DMA/IOMMU init fault after enabling Vanguard's IOMMU/Secure Boot/BIOS restrictions, not a dead motherboard. Flash the latest BIOS from the board maker, then in BIOS enable IOMMU/VT-d, TPM 2.0, and Secure Boot and update chipset drivers in Windows; if Windows only boots with IOMMU off, boot with IOMMU off, uninstall Riot Vanguard, update the BIOS, re-enable IOMMU, and reinstall Vanguard. Confirm `msinfo32` shows Virtualization-based security running before launching Valorant again.
- **Problem:** After enabling Vanguard's IOMMU / Secure Boot / BIOS restrictions and restarting, Windows BSODs (often DMA/IOMMU related). Users think the motherboard is dead.
- **Symptoms:** BSOD right after the Vanguard/BIOS hardening reboot; Windows may only boot with IOMMU/VT-d off; stop codes like `DRIVER_VERIFIER_DMA_VIOLATION`.
- **Steps:**
  1. Flash the latest BIOS from the board maker (Riot's VAN:Restriction targets broken pre-boot IOMMU).
  2. In BIOS enable IOMMU/VT-d, TPM 2.0, and Secure Boot; update chipset drivers in Windows.
  3. If Windows only boots with IOMMU off: boot that way, uninstall Riot Vanguard, update BIOS, re-enable IOMMU, reinstall Vanguard.
  4. Confirm `msinfo32` shows Virtualization-based security running before launching Valorant again.
- **Verify:** Boot with IOMMU on, Vanguard installed, and no BSOD on launch/exit.
- **Why it works:** The crash is usually a DMA/IOMMU init fault after the anticheat restriction, not permanent board damage. A fixed BIOS + clean Vanguard reinstall clears the bad path.
- **How we know:** Fixed by: termuxSolutions (X Presence); Used: https://x.com/termuxSolutions/status/2118415023873704052 (reply to https://x.com/opiumsoph/status/2118076008515412365)
- **Sources:** Riot VAN:Restriction motherboard article; Riot IOMMU docs; Microsoft DMA / verifier guidance.
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2118415023873704052 (reply to https://x.com/opiumsoph/status/2118076008515412365)
- **Branch:** 5.6 Termux and Android Linux
