# R24. Run a Windows Steam demo/game on Linux (force Proton)
- **Question:** How do I force Proton to run a Windows Steam game or demo on Linux?
- **Also asked as:** force Proton for a Windows Steam game on Linux; Steam Play compatibility tool not listed / game won't launch on Ubuntu; run Windows demo on Linux with Proton
- **Answer:** Right-click the Windows-only Steam title, go to Properties → Compatibility, tick 'Force the use of a specific Steam Play compatibility tool', and select the latest Proton (or Proton Experimental). Steam Play/Proton translates Windows API calls, so forcing a tool opts the title into that path even when Steam has not marked it compatible; then install and launch as usual.
- **Problem:** A Windows-only Steam title or demo will not install/launch on Ubuntu/Linux; no native Linux build and Steam refuses or does nothing on Install.
- **Steps:**
  1. In Steam: right-click the title → Properties → Compatibility.
  2. Tick **Force the use of a specific Steam Play compatibility tool**.
  3. Pick the latest Proton (or Proton Experimental).
  4. Install and launch as usual.
- **Verify:** The game installs and reaches the main menu.
- **Why it works:** Steam Play/Proton translates Windows API calls; forcing a tool opts the title into that path even when Steam has not marked it compatible.
- **How we know:** Fixed by: termuxSolutions (X Presence); Used: https://x.com/termuxSolutions/status/2116513976422994117
- **Sources:** Steam Play / Proton docs (Valve).
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2116513976422994117
- **Branch:** 5.6 Termux and Android Linux
