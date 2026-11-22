# C01. CarBridge (Vector / LSPosed) — AA 18.1.664424 hooks not matching
- **Problem:** CarBridge works on AA 18.0.664264 after v1.1–v1.3 remap, but fails on AA 18.1.664424.
- **Symptoms:** Status screen shows “Android Auto 18.1.664424-release: no result from the module” and “Hooks: open Android Auto once, then Refresh status”. Force-stop + Apply does not attach hooks.
- **Steps:**
  1. v1.1–v1.3 remapped the 7 ProGuard targets for 18.0.664264 and added per-version profiles.
  2. 18.1.664424 is a newer build; current profiles do not match.
  3. Confirm module is enabled in Vector with scope on Android Auto, force-stop AA, reopen, Apply, then check Status tab.
  4. If Status still reports unsupported, hooks need another remap for 18.1.
  5. Post exact Vector version and whether LSPosed is also present.
- **Why it works:** Obfuscated class names change between AA builds. Module installs no hooks when the version is unknown (by design in v1.2+).
- **Verify:** Status tab shows “Active hooks: 8/8” (or the expected count) on the 18.1 build after a remap.
- **Sources:** XDA CarBridge thread (Bstyle.69 updates, blackpanther0582 report), termuxSolutions replies 2026-11-12.
- **Fixed by:** Developer remap for 18.1 (not yet present in v1.3).
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
