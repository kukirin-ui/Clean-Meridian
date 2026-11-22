# Q01. Qin F22 (non-Pro) — recovery key combo
- **Problem:** Screen locked, passcode unknown, USB debugging off. Need recovery / factory reset.
- **Symptoms:** F21 Pro / F22 Pro combo (owl/heart + star + power) only shows logo then normal boot. Joystick UP + Power also failed to open menu on the reported unit.
- **Steps:**
  1. Documented combo for F22 non-Pro (xsmh/qin-doov-hacking): phone fully off, hold joystick UP + Power until boot menu appears. Select Recovery, then hold Power + Up again to enter recovery. Wipe data / factory reset.
  2. If menu never appears: hold past the logo 12–15 s; try again with cable out.
  3. If unit has Google Play and the account is known, Find My Device erase performs a factory reset without keys (will ask for the same Google account after).
  4. Do not jump to BROM tools solely to clear a lock screen.
- **Why it works:** Non-Pro uses a different key matrix than the Pro models. Documented source lists Power + Up.
- **Verify:** Recovery menu appears and factory reset completes, or Find My Device erase succeeds.
- **Sources:** GitHub xsmh/qin-doov-hacking button table, XDA thread (hlr10), termuxSolutions replies 2026-11-12.
- **Fixed by:** Documented Power + Up combo or Find My Device (when applicable).
- **Used:** UNFILLED
- **Branch:** 11.1 Vocational, operational, and everyday practical knowledge
