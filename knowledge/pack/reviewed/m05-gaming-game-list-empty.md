# M05. Gaming: installed games are missing from the game picker
- **Question:** Why are my installed games missing from the game picker in Meridian Family?
- **Also asked as:** game picker shows no games; Add any app list is short; game not in Detected games
- **Answer:** Use Meridian Family 2.3.7 or later, keep Auto-add new games on in Gaming > Game profiles, and for games Android does not flag as a game use Add any app and search its name.
- **Problem:** Game profiles show no games, or only a few.
- **Symptoms:** "Add any app" list is short; a game you play is not in Detected games.
- **Steps:**
  1. Use Meridian Family 2.3.7 or later (the launcher-app query is merged into the manifest).
  2. Gaming > Game profiles: keep "Auto-add new games" on; detected games get a profile by themselves.
  3. For a game Android does not flag as a game, use "Add any app" and search its name.
- **Verify:** The game appears under Detected games or in the profile list.
- **Why it works:** Android 11+ hides other apps unless the app declares a launcher query; GameScan also reads Android's game flag.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (apps/gaming/web/index.html (Game profiles, Auto-add new games, Add any app)) on 2026-11-22. Not run on a phone for this check.
- **Sources:** Android package visibility documentation; Meridian Family README 2.3.7.
- **Fixed by:** Meridian Family 2.4.3 build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
