# X01. Xiaomi Mi 12 Pro (zeus, China HyperOS 2) — damaged xbl_a
- **Question:** How do I fix a damaged xbl_a on Xiaomi Mi 12 Pro (zeus, China HyperOS 2) so OTA boots again?
- **Also asked as:** xbl_a unbootable Mi 12 Pro; OTA fails xbl_a China HyperOS 2; bootloader unlock damaged xbl_a
- **Answer:** Unlocking the bootloader does not repair a damaged xbl_a; it is a firmware restore problem, so use a full official ROM for the exact China HyperOS build instead of an incremental OTA, and do not rewrite xbl by hand without a known-good matching image.
- **Problem:** xbl_a marked unbootable by Android; OTA fails; system cannot recognise the partition while kernel still sees it; incremental OTA fails; device is China HyperOS 2 (zeus).
- **Symptoms:** System cannot recognise the partition; kernel still sees it. Incremental OTA fails. Device is China HyperOS 2 (zeus).
- **Steps:**
  1. Unlocking does not repair a damaged xbl_a. This is a firmware restore problem.
  2. No public unlock method for current China HyperOS 2 on this device is recommended.
  3. Do not start with unofficial unlock tools on a unit that already has a broken xbl.
  4. Prefer a full official ROM package for the exact China HyperOS build over a small incremental. Incrementals are stricter about partition state.
  5. If Fastboot or EDL is still reachable, use that path for the full package. Do not rewrite xbl by hand without a known-good matching image.
- **Verify:** Device accepts the full package and boots; OTA no longer fails on that partition.
- **Why it works:** Android already flagged the partition. Unlock tools do not rewrite xbl. A full package has a better chance of restoring consistency.
- **How we know:** Not recorded in the card.
- **Open:** The card says no public unlock method for current China HyperOS 2 is recommended, but does not give an alternative unlock path beyond using Fastboot or EDL if still reachable.
- **Sources:** XDA thread (itzarume), termuxSolutions replies 2026-11-12.
- **Fixed by:** Official full firmware restore (not unlock).
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
