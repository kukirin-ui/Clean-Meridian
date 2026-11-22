# R33. Termux keyboard: get text predictions (swipe extra-keys)
- **Question:** How do I get text predictions (swipe extra-keys) on the Termux keyboard?
- **Also asked as:** Termux keyboard swipe extra-keys text predictions; Termux no autocorrect word predictions swipe; Termux extra-keys row swipe left predictions
- **Answer:** The Play Store Termux build lacks the current input behavior; install Termux from F-Droid or GitHub, then swipe the extra-keys row to the left to reveal a normal text box with predictions/autocorrect, and press Enter to send the line into the shell.
- **Problem:** Termux soft keyboard feels ancient — no autocorrect / word predictions, hard to type.
- **Symptoms:** Only the extra-keys row; Play Store Termux build; can't type comfortably.
- **Steps:**
  1. Install Termux from F-Droid or GitHub, not the Play Store (Play build is abandoned).
  2. Swipe the extra-keys row to the left — a normal text box with predictions/autocorrect appears.
  3. Type there, press Enter; the line is sent into the shell.
- **Verify:** Predictions show while typing; Enter injects the line into the session.
- **Why it works:** Extra-keys is a panel, not the only input surface; the F-Droid build keeps current input behavior.
- **How we know:** Fixed by: termuxSolutions (X Presence); Used: https://x.com/termuxSolutions/status/2109912780140576996
- **Sources:** Termux wiki — Touch Keyboard / extra-keys; F-Droid Termux listing
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2109912780140576996
- **Branch:** 5.6 Termux and Android Linux
