# M14. Living background moves too much, makes you dizzy, or costs battery
- **Question:** How do I stop the Meridian living background from moving with my phone tilt and reduce its battery cost?
- **Also asked as:** living background moves too much; background tilts and twists with phone; motion too fast battery drain
- **Answer:** Open Settings (any app; Core: family settings) and find Motion. Set Motion to Off for a still, centred picture, or to System so it moves without the gyroscope; use On only if you want it to follow the gyroscope (tilt and twist). Lower Level to Mid or Low to cap the frame rate at 90 or 60 fps and run fewer effects (High is 120). Motion is a family setting, so changing it in one app changes it in all five; Level is kept per app.
- **Problem:** The animated (living) background in a Meridian app follows the phone's tilt or runs at a high frame rate, and you want it calmer or cheaper on battery. The background tilts and twists with the phone; the phone gets warm on the menu; motion is distracting.
- **Symptoms:** The background tilts and twists with the phone; the phone gets warm on the menu; motion is distracting.
- **Steps:**
  1. Open Settings (any app; Core: family settings) and find Motion.
  2. Off: the picture stays still and centred. System: it moves, but without the gyroscope. On: it follows the gyroscope (tilt and twist).
  3. Lower Level to Mid or Low: the frame rate is capped at 90 or 60 fps and fewer effects run (High is 120).
  4. Motion is a family setting: changing it in one app changes it in all five. Level is kept per app.
- **Verify:** With Motion Off the background no longer reacts to tilting the phone; with Level Low the animation is visibly calmer.
- **Why it works:** One WebGL2 engine draws every app's background; Motion picks the input (none, system, gyroscope) and Level sets the fps cap and the number of effects.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (shared/web/mfx-gl.js (Motion, Level 60/90/120 fps); FAMILY_SYNC_KEYS) on 2026-11-22. Not run on a phone for this check.
- **Sources:** Meridian Family 2.5.1 living backgrounds (kit/fx/mfx-gl.js, tests/livingtest.js).
- **Fixed by:** Meridian Family 2.5.1 build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
