# R28. Unexpected black-screen shutdown (Kernel-Power 41 / WHEA)
- **Question:** How do I fix unexpected black-screen shutdown with Kernel-Power 41 / WHEA errors on Windows?
- **Also asked as:** Kernel-Power 41 black screen; WHEA-Logger error before shutdown; PC powers off under load no BSOD
- **Answer:** A Kernel-Power 41 means Windows lost power without a clean shutdown; check Event Viewer for Kernel-Power Event ID 41 and WHEA-Logger errors, note whether it happens under load or idle, then reseat GPU power plugs, check PSU cables/wattage, update chipset and GPU drivers, and run `chkdsk` / RAM test if WHEA points at memory. Disable automatic restart (System → Advanced → Startup and Recovery) so a real BSOD can show next time.
- **Problem:** PC occasionally powers off to a black screen with no BSOD screen.
- **Symptoms:** Sudden power-off under load or idle; no stop-code splash; Event Viewer shows Kernel-Power 41 and sometimes WHEA-Logger errors just before.
- **Steps:**
  1. After reboot: Event Viewer → Windows Logs → System. Filter for Kernel-Power Event ID 41 and WHEA-Logger.
  2. Note whether it happens under load (GPU/CPU stress) or idle — that splits power-delivery vs driver/thermal.
  3. Check PSU cables / wattage, reseat GPU power plugs, update chipset + GPU drivers, run `chkdsk` / RAM test if WHEA points at memory.
  4. Disable automatic restart (System → Advanced → Startup and Recovery) so a real BSOD can show next time.
- **Verify:** Next unexpected reboot leaves a Kernel-Power 41 with a clearer prior error; or the crashes stop after PSU/driver fix.
- **Why it works:** Kernel-Power 41 means Windows lost power without a clean shutdown; the preceding WHEA/driver events name the real culprit.
- **How we know:** Fixed by: termuxSolutions (X Presence); Used: https://x.com/termuxSolutions/status/2110508376283373997 ; https://x.com/termuxSolutions/status/2110474866600374393
- **Sources:** Microsoft Kernel-Power 41 documentation; Windows Reliability Monitor
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2110508376283373997 ; https://x.com/termuxSolutions/status/2110474866600374393
- **Branch:** 5.6 Termux and Android Linux
