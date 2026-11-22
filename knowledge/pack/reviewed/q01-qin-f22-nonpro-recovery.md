# Q01. Qin F22 (non-Pro) — recovery key combo
- **Question:** What is the recovery key combo for a Qin F22 (non-Pro) to perform recovery or factory reset?
- **Also asked as:** Qin F22 non-Pro recovery key combo; F22 non-Pro factory reset without passcode; Qin F22 boot menu joystick up power
- **Answer:** For a Qin F22 non-Pro with a locked screen, passcode unknown and USB debugging off, use the documented recovery key combo: with the phone fully off, hold joystick UP + Power until the boot menu appears, then select Recovery and hold Power + Up again to enter recovery, and perform Wipe data / factory reset. If the menu never appears, hold past the logo for 12–15 s or try again with the cable out. If the unit has Google Play and the account is known, use Find My Device erase to perform a factory reset without keys (it will ask for the same Google account afterward). Do not jump to BROM tools solely to clear a lock screen.
- **Problem:** Screen locked, passcode unknown, USB debugging off. Need recovery / factory reset.
- **Symptoms:** F21 Pro / F22 Pro combo (owl/heart + star + power) only shows logo then normal boot. Joystick UP + Power also failed to open menu on the reported unit.
- **Steps:**
  1. Documented combo for F22 non-Pro (xsmh/qin-doov-hacking): phone fully off, hold joystick UP + Power until boot menu appears. Select Recovery, then hold Power + Up again to enter recovery. Wipe data / factory reset.
  2. If menu never appears: hold past the logo 12–15 s; try again with cable out.
  3. If unit has Google Play and the account is known, Find My Device erase performs a factory reset without keys (will ask for the same Google account after).
  4. Do not jump to BROM tools solely to clear a lock screen.
- **Verify:** Recovery menu appears and factory reset completes, or Find My Device erase succeeds.
- **Why it works:** Non-Pro uses a different key matrix than the Pro models. Documented source lists Power + Up.
- **How we know:** Not recorded in the card.
- **Open:** The card says the F21 Pro / F22 Pro combo (owl/heart + star + power) only shows the logo then normal boot, and that Joystick UP + Power also failed to open the menu on the reported unit, while the documented non-Pro combo is Power + Up; the card does not explain why the reported unit's UP + Power failed or how to distinguish non-Pro from Pro models beyond the key matrix.
- **Sources:** GitHub xsmh/qin-doov-hacking button table, XDA thread (hlr10), termuxSolutions replies 2026-11-12.
- **Fixed by:** Documented Power + Up combo or Find My Device (when applicable).
- **Used:** UNFILLED
- **Branch:** 11.1 Vocational, operational, and everyday practical knowledge
