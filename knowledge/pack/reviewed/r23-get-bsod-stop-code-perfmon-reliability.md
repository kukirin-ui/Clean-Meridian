# R23. Find the BSOD stop code after the fact (`perfmon /rel`)
- **Question:** How do I find the BSOD stop code after the fact using perfmon?
- **Also asked as:** find BSOD stop code after crash; reliability monitor bug check code; read blue screen code from perfmon
- **Answer:** Open Reliability Monitor with `perfmon /rel`, click the day of the crash and the red X / critical event, then read the BlueScreen / bug-check code and faulting module. Optionally open the newest `.dmp` in `C:\Windows\Minidump` with WinDbg and run `!analyze -v` for the driver name.
- **Problem:** The PC bluescreened and you missed the stop code on screen; Reliability Monitor stores critical events including bug-check codes even when you did not screenshot the BSOD.
- **Symptoms:** "Your device ran into a problem" with no photo of the code.
- **Steps:**
  1. Win+R → `perfmon /rel` → Enter.
  2. Open the day of the crash and click the red X / critical event.
  3. Read the BlueScreen / bug-check code and faulting module.
  4. Optional: open the newest `.dmp` in `C:\Windows\Minidump` with WinDbg and run `!analyze -v` for the driver name.
- **Verify:** You have a stop code (e.g. 0xCE, 0x141, 0xC0000221) and can match it to a recipe.
- **Why it works:** Windows Reliability Monitor stores critical events including bug-check codes even when you did not screenshot the BSOD.
- **How we know:** Not recorded in the card.
- **Sources:** Microsoft Reliability Monitor; WinDbg `!analyze`.
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2116514330455822504 ; https://x.com/termuxSolutions/status/2116514666910560338 ; https://x.com/termuxSolutions/status/2116520622050386118
- **Branch:** 5.6 Termux and Android Linux
