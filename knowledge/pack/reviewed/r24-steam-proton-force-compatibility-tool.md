# R24. Run a Windows Steam demo/game on Linux (force Proton)
- **Problem:** A Windows-only Steam title or demo will not install/launch on Ubuntu/Linux.
- **Symptoms:** No native Linux build; Steam refuses or does nothing on Install.
- **Steps:**
  1. In Steam: right-click the title → Properties → Compatibility.
  2. Tick **Force the use of a specific Steam Play compatibility tool**.
  3. Pick the latest Proton (or Proton Experimental).
  4. Install and launch as usual.
- **Why it works:** Steam Play/Proton translates Windows API calls; forcing a tool opts the title into that path even when Steam has not marked it compatible.
- **Verify:** The game installs and reaches the main menu.
- **Sources:** Steam Play / Proton docs (Valve).
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2116513976422994117
- **Branch:** 5.6 Termux and Android Linux
