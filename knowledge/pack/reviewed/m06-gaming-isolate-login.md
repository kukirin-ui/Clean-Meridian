# M06. Gaming Isolate: game loses login, cloud save or anti-cheat
- **Question:** How do I fix a game losing login, cloud save or anti-cheat after using Gaming Isolate?
- **Also asked as:** game asks to log in again after Isolate; "Google Play services required" after Isolate; Isolate game loses login or cloud save or anti-cheat
- **Answer:** Turn on Keep Google Play services in Gaming > Isolate (default on), tick the game and anything it needs such as voice chat and the game launcher, then run Isolate again and read the list of what was stopped. Many games use Play services for sign-in, cloud saves and integrity checks, so the stopped list must not include com.google.android.gms.
- **Problem:** After Isolate a game asks to log in again or will not start a match.
- **Symptoms:** Login screen after Isolate; "Google Play services required".
- **Steps:**
  1. Gaming > Isolate: turn "Keep Google Play services" on (default).
  2. Tick the game and anything it needs (voice chat, the launcher of the game).
  3. Run Isolate again and read the list of what was stopped.
- **Verify:** The game signs in; the stopped list does not include com.google.android.gms.
- **Why it works:** Many games use Play services for sign-in, cloud saves and integrity checks.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (apps/gaming/web/index.html (Isolate, Keep Google Play services)) on 2026-11-22. Not run on a phone for this check.
- **Sources:** Meridian Family README 2.4.2.
- **Fixed by:** Meridian Family 2.4.3 build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
