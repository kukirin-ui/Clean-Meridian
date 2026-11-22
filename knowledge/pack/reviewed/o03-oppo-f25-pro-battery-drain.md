# O03. Oppo F25 Pro — battery drain after Android 16 update
- **Problem:** Battery drain after Android 16 update.
- **Symptoms:** Higher drain than before the update. User asked whether to update all apps including system apps.
- **Steps:**
  1. A day or two of drain after a big update is normal while the phone reoptimizes.
  2. Update everything in the Play Store, including system apps that show updates.
  3. Open Settings → Battery → Battery usage and restrict the top consumers.
  4. If drain continues after 48 hours, next steps are cache wipe from recovery or a full official package reflash.
- **Why it works:** Post-update reoptimization and outdated apps are the most common causes. Restricting the top app and updating the rest addresses the majority of cases.
- **Verify:** Battery usage graph returns to pre-update levels after 48 h, or a specific app is identified and restricted.
- **Sources:** X thread (Ramanan / Oppo F25 Pro), termuxSolutions reply 2026-10-31 / 2026-11-13.
- **Fixed by:** App updates + battery restriction; further steps only if still draining after 48 h.
- **Used:** UNFILLED
- **Branch:** 11.1 Vocational, operational, and everyday practical knowledge
