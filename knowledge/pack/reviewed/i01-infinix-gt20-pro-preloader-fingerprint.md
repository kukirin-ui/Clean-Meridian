# I01. Infinix GT 20 Pro (X6871 / MT6895 0x1172) — preloader recovery + fingerprint
- **Problem:** Stuck in preloader / black screen after bad downgrade. Public tools fail. After recovery, fingerprint does not work.
- **Symptoms:** mtkclient / SPFT / UnlockTool / DFT Pro stop (DAA/auth wall). Phone recovered only with paid Android Multi Tool + matching Android 15 scatter. Fingerprint enrollment fails after flash.
- **Steps:**
  1. Public tools exhausted → temporary hourly access to official Android Multi Tool.
  2. Flash matching Android 15 package (Global / OP001… or ROM 1).
  3. For fingerprint: re-flash only the persist partition from the exact same Android 15 scatter, reboot, then enroll.
  4. If still fails, use the service tool’s fingerprint calibration option (same tool that recovered the unit).
- **Why it works:** Auth/DA pair matched only the Android 15 package. Fingerprint data lives in persist; a clean flash leaves it uncalibrated.
- **Verify:** Device boots Android 15. Fingerprint enrolls and stays active after reboot.
- **Sources:** mr-ruhid post + screenshots (Android Multi Tool), termuxSolutions replies 2026-11-09.
- **Fixed by:** Authorized tool + matching persist reflash.
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
