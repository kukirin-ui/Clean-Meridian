# R18. Android 17 QPR1 hides Developer options / ADB flags from apps
- **Question:** Why does Android 17 QPR1 hide Developer options / ADB flags from apps and break app checks that read adb_enabled or development_settings_enabled?
- **Also asked as:** Android 17 QPR1 hides developer options from apps; adb_enabled development_settings_enabled always 0 third-party apps; banking app blocks launch developer options USB debugging Android 17
- **Answer:** On Android 17 QPR1, AOSP makes adb_enabled and development_settings_enabled always read as 0 for third-party apps, so checks built only on those two flags stop working. Turn Developer options (and USB debugging) fully off before opening the sensitive app as a short-term workaround; as an app author, prefer Play Integrity or 'is ADB actually connected' style checks instead of raw developer-flag reads.
- **Problem:** Finance / rail / banking apps refuse to run when Developer options or USB debugging are on — and users wonder if Android 17 changes that.
- **Symptoms:** App blocks launch while adb_enabled or development_settings_enabled would have been 1; turning both off "fixes" it.
- **Steps:**
  1. Short-term: turn Developer options fully off (and USB debugging) before opening the sensitive app.
  2. On Android 17 QPR1 (Pixels first, then others): AOSP makes adb_enabled and development_settings_enabled always read as 0 for third-party apps. Checks built only on those two flags go blind.
  3. Root, Play Integrity, and other device signals are unchanged — apps that use those still see the real state.
  4. Prefer Play Integrity / "is ADB actually connected" style checks over raw developer-flag reads when you are the app author.
- **Verify:** With Developer options on, the flag-only app launches on a QPR1 build; non-QPR1 builds still need the toggles off.
- **Why it works:** QPR1 stops leaking the developer toggles to third-party apps, so flag-only blockers stop firing. Stronger integrity checks still apply.
- **How we know:** Fixed by: termuxSolutions (X Presence); Used: https://x.com/termuxSolutions/status/2117419028914586061 ; https://x.com/termuxSolutions/status/2117419392225214525
- **Open:** The card does not give the exact AOSP change identifier or build number beyond 'Android 17 QPR1'. The card does not state whether the flag-only blocker is a real app behaviour or a hypothetical; it only says apps 'refuse to run' and that flag-only blockers stop firing.
- **Sources:** AOSP change notes for Android 17 QPR1 developer-settings visibility; Play Integrity docs.
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2117419028914586061 ; https://x.com/termuxSolutions/status/2117419392225214525
- **Branch:** 5.6 Termux and Android Linux
