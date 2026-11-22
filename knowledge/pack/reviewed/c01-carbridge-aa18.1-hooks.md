# C01. CarBridge (Vector / LSPosed) — AA 18.1.664424 hooks not matching
- **Question:** How do I fix CarBridge (Vector / LSPosed) hooks not matching on Android Auto 18.1.664424?
- **Also asked as:** CarBridge no result from the module 18.1.664424; Hooks: open Android Auto once, then Refresh status; Android Auto 18.1.664424-release: no result from the module
- **Answer:** CarBridge's current per-version profiles do not match Android Auto 18.1.664424, so the module installs no hooks; force-stop + Apply does not attach them. Remap the 7 ProGuard targets for 18.1.664424 (a newer build whose obfuscated class names differ from 18.0.664264), then enable the module in Vector with scope on Android Auto, force-stop AA, reopen, Apply, and check the Status tab; if Status still reports unsupported, hooks need another remap for 18.1.
- **Problem:** CarBridge works on AA 18.0.664264 after v1.1–v1.3 remap, but fails on AA 18.1.664424: Status screen shows “Android Auto 18.1.664424-release: no result from the module” and “Hooks: open Android Auto once, then Refresh status”; force-stop + Apply does not attach hooks.
- **Symptoms:** Status screen shows “Android Auto 18.1.664424-release: no result from the module” and “Hooks: open Android Auto once, then Refresh status”. Force-stop + Apply does not attach hooks.
- **Steps:**
  1. v1.1–v1.3 remapped the 7 ProGuard targets for 18.0.664264 and added per-version profiles.
  2. 1.664424 is a newer build; current profiles do not match.
  3. Confirm module is enabled in Vector with scope on Android Auto, force-stop AA, reopen, Apply, then check Status tab.
  4. If Status still reports unsupported, hooks need another remap for 18.1.
  5. Post exact Vector version and whether LSPosed is also present.
- **Verify:** Status tab shows “Active hooks: 8/8” (or the expected count) on the 18.1 build after a remap.
- **Why it works:** Obfuscated class names change between AA builds. Module installs no hooks when the version is unknown (by design in v1.2+).
- **How we know:** Not recorded in the card.
- **Open:** The card says Status should show 'Active hooks: 8/8' (or the expected count), but does not say what count applies to 18.1. The card does not record whether LSPosed is present; step 5 asks the user to post whether it is.
- **Sources:** XDA CarBridge thread (Bstyle.69 updates, blackpanther0582 report), termuxSolutions replies 2026-11-12.
- **Fixed by:** Developer remap for 18.1 (not yet present in v1.3).
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
