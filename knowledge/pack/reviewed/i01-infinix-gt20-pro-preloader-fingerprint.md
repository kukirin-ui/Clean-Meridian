# I01. Infinix GT 20 Pro (X6871 / MT6895 0x1172) — preloader recovery + fingerprint
- **Question:** How do I recover an Infinix GT 20 Pro (X6871 / MT6895 0x1172) from preloader/black screen and fix the fingerprint that stops working after flashing?
- **Also asked as:** Infinix GT 20 Pro X6871 fingerprint not working after recovery; MT6895 0x1172 preloader recovery fingerprint; Android Multi Tool Infinix GT 20 Pro fingerprint calibration
- **Answer:** The phone was recovered with a paid Android Multi Tool and a matching Android 15 scatter, but the fingerprint still fails because fingerprint data lives in the persist partition and a clean flash leaves it uncalibrated. Re-flash only the persist partition from the exact same Android 15 scatter, reboot, then enroll; if it still fails, use the service tool's fingerprint calibration option from the same tool that recovered the unit.
- **Problem:** Stuck in preloader / black screen after bad downgrade; public tools (mtkclient / SPFT / UnlockTool / DFT Pro) stop (DAA/auth wall); after recovery, fingerprint does not work and enrollment fails after flash.
- **Symptoms:** mtkclient / SPFT / UnlockTool / DFT Pro stop (DAA/auth wall). Phone recovered only with paid Android Multi Tool + matching Android 15 scatter. Fingerprint enrollment fails after flash.
- **Steps:**
  1. Public tools exhausted → temporary hourly access to official Android Multi Tool.
  2. Flash matching Android 15 package (Global / OP001… or ROM 1).
  3. For fingerprint: re-flash only the persist partition from the exact same Android 15 scatter, reboot, then enroll.
  4. If still fails, use the service tool's fingerprint calibration option (same tool that recovered the unit).
- **Verify:** Device boots Android 15. Fingerprint enrolls and stays active after reboot.
- **Why it works:** Auth/DA pair matched only the Android 15 package. Fingerprint data lives in persist; a clean flash leaves it uncalibrated.
- **How we know:** Not recorded in the card.
- **Open:** The card does not state which specific Android 15 scatter or ROM variant (Global / OP001… or ROM 1) to use, only that it must match the one used for recovery. The card does not give the exact command or menu path for the service tool's fingerprint calibration option.
- **Sources:** mr-ruhid post + screenshots (Android Multi Tool), termuxSolutions replies 2026-11-09.
- **Fixed by:** Authorized tool + matching persist reflash.
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
