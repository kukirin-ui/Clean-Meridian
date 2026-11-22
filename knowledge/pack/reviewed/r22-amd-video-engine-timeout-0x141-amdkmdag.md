# R22. AMD VIDEO_ENGINE_TIMEOUT_DETECTED (0x141) / amdkmdag.sys
- **Question:** How do I fix AMD VIDEO_ENGINE_TIMEOUT_DETECTED (0x141) / amdkmdag.sys causing a black screen or crash mid-game on an AMD GPU with Adrenalin?
- **Also asked as:** amdkmdag.sys crash; VIDEO_ENGINE_TIMEOUT_DETECTED 0x141; AMD GPU black screen TDR
- **Answer:** 0x141 means the AMD video engine stopped responding, usually due to leftover or corrupt AMD driver state or an aggressive clock setting; fix it by running the AMD Cleanup Utility, rebooting, then installing the latest Adrenalin with a clean/custom install, dropping any GPU overclock or undervolt, and turning off overlays and tuning extras while testing.
- **Problem:** Windows resets the GPU; Reliability Monitor or dump names VIDEO_ENGINE_TIMEOUT_DETECTED (0x141) and amdkmdag.sys.
- **Symptoms:** Black screen / TDR; crash mid-game; AMD GPU + Adrenalin stack.
- **Steps:**
  1. Run AMD Cleanup Utility (safe mode if needed).
  2. Reboot, then install the latest Adrenalin with a clean/custom install.
  3. Drop any GPU overclock or undervolt.
  4. Turn off overlays and tuning extras while testing.
- **Verify:** Extended play session without TDR; Reliability Monitor stays clean.
- **Why it works:** 0x141 means the video engine stopped responding. Leftover/corrupt AMD driver state is the usual software cause; clocks that are too aggressive trip the same watchdog.
- **How we know:** Fixed by: termuxSolutions (X Presence); Used: https://x.com/termuxSolutions/status/2116520276737613992
- **Sources:** AMD Cleanup Utility; Microsoft TDR / video-engine timeout docs.
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2116520276737613992
- **Branch:** 5.6 Termux and Android Linux
