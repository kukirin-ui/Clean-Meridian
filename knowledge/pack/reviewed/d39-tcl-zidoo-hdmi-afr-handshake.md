# D39. TCL Q7C and Zidoo: isolate HDMI renegotiation at playback start
- **Status: unverified, liked/thanked only**
- **Proposed category:** 06-mobile-everyday; Architect review required before promotion.
- **Problem:** HDMI drops to NoSignal just after the first video frame.
- **Symptoms:** TV logs show unstable TMDS clock while the player keeps outputting; standby/wake restores the link.
- **Steps:**
  1. Disable Zidoo Auto Frame Rate for local and third-party playback as an A/B test.
  2. Set HDMI signal format to Standard rather than Enhanced for the test.
  3. Try HDMI 2 on the TV and power both devices off at the mains for 60 seconds before retesting.
  4. Change one setting at a time and compare the same clip; this is link diagnosis, not a confirmed firmware repair.
- **Why it works:** Playback-start mode changes can trigger a new HDMI handshake; simplifying the link tests whether relocking is failing.
- **Verify:** The same clip retains signal across playback start/stop. Restore settings individually to locate the trigger.
- **Proof:** The asker liked the reply; no result with AFR disabled or a different port was reported.
- **Sources:**
  - https://xdaforums.com/posts/90777415/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90777415/
- **Branch:** 6.6 Geography, demography, and urban studies
