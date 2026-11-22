# D39. TCL Q7C and Zidoo: isolate HDMI renegotiation at playback start
- **Question:** How do I fix HDMI dropping to NoSignal on TCL Q7C with a Zidoo player after the first video frame?
- **Also asked as:** TCL Q7C HDMI drops to NoSignal after first video frame; Zidoo HDMI handshake failure on TCL Q7C; HDMI unstable TMDS clock TCL Q7C Zidoo
- **Answer:** Disable Zidoo Auto Frame Rate for local and third-party playback, set the HDMI signal format to Standard instead of Enhanced, and test HDMI 2 with both devices powered off at the mains for 60 seconds before retesting. Change one setting at a time and compare the same clip; this is link diagnosis, not a confirmed firmware repair.
- **Problem:** HDMI drops to NoSignal just after the first video frame.
- **Symptoms:** TV logs show unstable TMDS clock while the player keeps outputting; standby/wake restores the link.
- **Steps:**
  1. Disable Zidoo Auto Frame Rate for local and third-party playback as an A/B test.
  2. Set HDMI signal format to Standard rather than Enhanced for the test.
  3. Try HDMI 2 on the TV and power both devices off at the mains for 60 seconds before retesting.
  4. Change one setting at a time and compare the same clip; this is link diagnosis, not a confirmed firmware repair.
- **Verify:** The same clip retains signal across playback start/stop. Restore settings individually to locate the trigger.
- **Why it works:** Playback-start mode changes can trigger a new HDMI handshake; simplifying the link tests whether relocking is failing.
- **How we know:** The asker liked the reply; no result with AFR disabled or a different port was reported.
- **Open:** No result with AFR disabled or a different port was reported, so the card does not confirm which setting fixes the issue. The card says standby/wake restores the link, but does not say whether that means the problem is power-related or handshake-related.
- **Proposed category:** 06-mobile-everyday; Architect review required before promotion.
- **Proof:** The asker liked the reply; no result with AFR disabled or a different port was reported.
- **Sources:**
  - https://xdaforums.com/posts/90777415/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90777415/
- **Branch:** 6.6 Geography, demography, and urban studies
