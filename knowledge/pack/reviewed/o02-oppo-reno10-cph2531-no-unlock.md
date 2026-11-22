# O02. Oppo Reno 10 5G (CPH2531 / Dimensity 7050) — no public bootloader unlock
- **Problem:** Want to unlock bootloader. MTKClient fails. Volume Down + Power shows fastboot then reboots to stock.
- **Symptoms:** CPH2531 confirmed. Fastboot screen appears briefly then device returns to stock. No official unlock method published.
- **Steps:**
  1. Confirm model is CPH2531 (Reno 10 5G, MT6877).
  2. No public official unlock exists for this model.
  3. MTKClient / older BROM paths are blocked by current secure boot.
  4. Do not use unofficial paid unlock tools — high risk of soft-brick on this platform.
  5. If unlock is only needed for a specific purpose, state the exact goal; otherwise bootloader stays locked.
- **Why it works:** Oppo has not released an unlock for Reno 10 series. Observed behavior is expected on locked secure-boot units.
- **Verify:** N/A — no free public method confirmed.
- **Sources:** XDA thread (denny32san), termuxSolutions replies 2026-11-12.
- **Fixed by:** None public. Official path only if Oppo ever releases one.
- **Used:** UNFILLED
- **Branch:** 11.1 Vocational, operational, and everyday practical knowledge
