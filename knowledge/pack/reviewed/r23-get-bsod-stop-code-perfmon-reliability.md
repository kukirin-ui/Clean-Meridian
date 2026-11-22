# R23. Find the BSOD stop code after the fact (`perfmon /rel`)
- **Problem:** The PC bluescreened and you missed the stop code on screen.
- **Symptoms:** "Your device ran into a problem" with no photo of the code.
- **Steps:**
  1. Win+R → `perfmon /rel` → Enter.
  2. Open the day of the crash and click the red X / critical event.
  3. Read the BlueScreen / bug-check code and faulting module.
  4. Optional: open the newest `.dmp` in `C:\Windows\Minidump` with WinDbg and run `!analyze -v` for the driver name.
- **Why it works:** Windows Reliability Monitor stores critical events including bug-check codes even when you did not screenshot the BSOD.
- **Verify:** You have a stop code (e.g. 0xCE, 0x141, 0xC0000221) and can match it to a recipe.
- **Sources:** Microsoft Reliability Monitor; WinDbg `!analyze`.
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2116514330455822504 ; https://x.com/termuxSolutions/status/2116514666910560338 ; https://x.com/termuxSolutions/status/2116520622050386118
- **Branch:** 5.6 Termux and Android Linux
