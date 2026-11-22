# M11. Change the theme, colour or motion in a Meridian app
- **Question:** How do I change the theme, colour or motion in a Meridian app?
- **Also asked as:** change theme colour motion in Meridian app; Meridian app shows old colour after change; Meridian settings Look and Feel Theme Colour Motion
- **Answer:** Open the app's Settings and tap the choice you want under Look and Feel (Theme, Colour, Language, Motion, Motion level, Showcase, Haptics, Notices); it applies at once with no restart. Theme, Language, Motion, Haptics and Notices reach the other four apps by themselves; Colour, Motion level and Showcase are kept per app (web storage key `m-prefs`), so repeat those in every app you want to change. If a choice is lost after a restart, the app's data was cleared (Android Settings > Apps > Storage > Clear data) and you must pick it again.
- **Problem:** You want another theme, colour or motion in a Meridian app, or a change made in one app does not show in another. Chat, Gaming, Parallel, NullCloud or Core still shows the old colour or theme; a change in one app did not reach the others.
- **Symptoms:** Chat, Gaming, Parallel, NullCloud or Core still shows the old colour or theme; a change in one app did not reach the others.
- **Steps:**
  1. Open the app's Settings. The Look and Feel groups are the same in all five apps, in the same order: Theme, Colour, Language, Motion, Motion level, Showcase, Haptics, Notices.
  2. Tap the choice you want. It applies at once; no restart is needed.
  3. Theme, Language, Motion, Haptics and Notices are shared: a change in one app reaches the other four. Colour, Motion level and Showcase are kept per app, so repeat those in every app you want to change.
  4. Meridian (the blue-purple circle, first in the Colour row) is the default; Bronze is the darkest colour, easiest on the eyes. Another colour also tints the background picture; Showcase On shows the full picture with every effect.
  5. If a choice is lost after a restart, the app's data was cleared (Android Settings > Apps > Storage > Clear data): pick it again.
- **Verify:** Close the app fully, open it again: the same theme and colour are shown.
- **Why it works:** Every app stores its settings in its own web storage (key `m-prefs`) and applies them to its pages and its living background at once.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (shared/web/meridian-fx.js; FAMILY_SYNC_KEYS in every app; apps/core/web/hub.js) on 2026-11-22. Not run on a phone for this check.
- **Open:** The card does not say what to do if a choice is lost after a restart other than clearing data and re-picking it. The card does not explain how to open an app's Settings beyond 'Open the app's Settings'.
- **Sources:** Meridian Glass change (team/design/knowledge, 2026-11); tests/glasstest.js.
- **Fixed by:** Meridian Glass build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
