# X01. Xiaomi Mi 12 Pro (zeus, China HyperOS 2) — damaged xbl_a
- **Problem:** xbl_a marked unbootable by Android. OTA fails. User wants bootloader unlock to fix it.
- **Symptoms:** System cannot recognise the partition; kernel still sees it. Incremental OTA fails. Device is China HyperOS 2 (zeus).
- **Steps:**
  1. Unlocking does not repair a damaged xbl_a. This is a firmware restore problem.
  2. No public unlock method for current China HyperOS 2 on this device is recommended.
  3. Do not start with unofficial unlock tools on a unit that already has a broken xbl.
  4. Prefer a full official ROM package for the exact China HyperOS build over a small incremental. Incrementals are stricter about partition state.
  5. If Fastboot or EDL is still reachable, use that path for the full package. Do not rewrite xbl by hand without a known-good matching image.
- **Why it works:** Android already flagged the partition. Unlock tools do not rewrite xbl. A full package has a better chance of restoring consistency.
- **Verify:** Device accepts the full package and boots; OTA no longer fails on that partition.
- **Sources:** XDA thread (itzarume), termuxSolutions replies 2026-11-12.
- **Fixed by:** Official full firmware restore (not unlock).
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
