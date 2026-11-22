# M06. Gaming Isolate: game loses login, cloud save or anti-cheat
- **Problem:** After Isolate a game asks to log in again or will not start a match.
- **Symptoms:** Login screen after Isolate; "Google Play services required".
- **Steps:**
  1. Gaming > Isolate: turn "Keep Google Play services" on (default).
  2. Tick the game and anything it needs (voice chat, the launcher of the game).
  3. Run Isolate again and read the list of what was stopped.
- **Why it works:** Many games use Play services for sign-in, cloud saves and integrity checks.
- **Verify:** The game signs in; the stopped list does not include com.google.android.gms.
- **Sources:** Meridian Family README 2.4.2.
- **Fixed by:** Meridian Family 2.4.3 build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
