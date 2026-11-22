# R14. SFC/DISM from WinRE (offline, when online SFC fails)
- **Problem:** You are in Windows Recovery Environment (`X:\Windows\System32`) and plain `sfc /scannow` stops early (e.g. at 21%) or reports it cannot perform the operation.
- **Symptoms:** Photo/path shows `X:\`; online `/Online` DISM switches do nothing useful here.
- **Steps:**
  1. Run `bcdedit` and note the OS device letter (often `D:`, not `C:`).
  2. `chkdsk /f D:`
  3. `sfc /scannow /offbootdir=D:\ /offwindir=D:\Windows`
  4. `DISM /image:D:\ /cleanup-image /restorehealth`
  5. Swap `D:` for the letter `bcdedit` showed. If corruption remains after a clean pass, test RAM and the SSD (see R4).
- **Why it works:** In WinRE the running system is the ramdisk on `X:`. Offline switches point SFC/DISM at the real Windows volume.
- **Verify:** Offline SFC completes; Windows boots and `sfc /scannow` online reports no integrity violations.
- **Sources:** Microsoft Learn — WinRE startup troubleshooting (BCDEdit + offline SFC/DISM/CHKDSK); Microsoft Support SFC tool.
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2118136052099825970 (reply to https://x.com/AjayYadavwpbs/status/2118078147761787064)
- **Branch:** 5.6 Termux and Android Linux
