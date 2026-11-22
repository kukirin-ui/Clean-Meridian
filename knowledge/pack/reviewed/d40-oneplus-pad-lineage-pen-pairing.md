# D40. OnePlus Pad LineageOS: pair the pen before testing pressure
- **Question:** How do I pair the OnePlus Pad pen before testing pressure after installing LineageOS?
- **Also asked as:** OnePlus Pad LineageOS pen pairing pressure; OPD2514 stylus pressure after LineageOS; pair OnePlus Pad pen Bluetooth LineageOS
- **Answer:** Pair the pen before testing pressure: attach it to its charging position, then tap the Pen attached / Tap to connect notification to complete Bluetooth pairing. The LineageOS OplusPen service relays pressure once paired, so test pressure in an app; do not promise OxygenOS settings page, button mapping, battery widget or palm rejection from this source.
- **Problem:** The owner needs to know whether stylus pressure survives an official LineageOS install; basic pen service exists but OxygenOS-specific UI/features are not the same.
- **Symptoms:** Basic pen service exists but OxygenOS-specific UI/features are not the same.
- **Steps:**
  1. Match the supported OPD2514 model and follow the official device install guide's required OxygenOS base; do not apply these assumptions to a GSI.
  2. Attach the pen to its charging position.
  3. Tap the Pen attached / Tap to connect notification to complete Bluetooth pairing.
  4. Test pressure in an app. The reported device-tree behaviour caps refresh to 120 Hz while connected; it is not evidence of a broken display.
  5. Do not promise the OxygenOS settings page, button mapping, battery widget or palm rejection from this source.
- **Verify:** The pen pairs and pressure varies in a test app; verify palm rejection separately.
- **Why it works:** The LineageOS OplusPen service relays pressure once the pen is paired; a GSI does not necessarily include it.
- **How we know:** The answer was liked. It was based on device-tree reading, not the author's long-term pen test or an asker-confirmed flash.
- **Open:** The card says the answer was liked and based on device-tree reading, not an author's long-term pen test or asker-confirmed flash, so the pressure result is not independently verified. Palm rejection must be verified separately and is not covered by this card.
- **Proposed category:** 03-root-roms-recovery; Architect review required before promotion.
- **Proof:** The answer was liked. It was based on device-tree reading, not the author's long-term pen test or an asker-confirmed flash.
- **Sources:**
  - https://xdaforums.com/posts/90777377/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90777377/
- **Branch:** 5.6 Termux and Android Linux
