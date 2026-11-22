# M14. Living background moves too much, makes you dizzy, or costs battery
- **Problem:** The animated (living) background in a Meridian app follows the phone's tilt or runs at a high frame rate, and you want it calmer or cheaper on battery.
- **Symptoms:** The background tilts and twists with the phone; the phone gets warm on the menu; motion is distracting.
- **Steps:**
  1. Open Settings (any app; Core: family settings) and find Motion.
  2. Off: the picture stays still and centred. System: it moves, but without the gyroscope. On: it follows the gyroscope (tilt and twist).
  3. Lower Level to Mid or Low: the frame rate is capped at 90 or 60 fps and fewer effects run (High is 120).
  4. Motion and Level are one family setting: changing them in one app changes them in all five.
- **Why it works:** One WebGL2 engine draws every app's background; Motion picks the input (none, system, gyroscope) and Level sets the fps cap and the number of effects.
- **Verify:** With Motion Off the background no longer reacts to tilting the phone; with Level Low the animation is visibly calmer.
- **Sources:** Meridian Family 2.5.1 living backgrounds (kit/fx/mfx-gl.js, tests/livingtest.js).
- **Fixed by:** Meridian Family 2.5.1 build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
