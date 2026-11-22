# R14. SFC/DISM from WinRE (offline, when online SFC fails)
- **Question:** How do I run SFC/DISM from WinRE when online SFC fails?
- **Also asked as:** sfc /scannow fails in WinRE at 21%; offline SFC /offbootdir /offwindir; DISM /image from recovery environment
- **Answer:** In WinRE the running system is the ramdisk on `X:`, so online `/Online` DISM switches do nothing useful. Run `bcdedit` to find the OS device letter (often `D:`, not `C:`), then `chkdsk /f D:`, then `sfc /scannow /offbootdir=D:\ /offwindir=D:\Windows`, then `DISM /image:D:\ /cleanup-image /restorehealth`, swapping `D:` for the letter `bcdedit` showed. If corruption remains after a clean pass, test RAM and the SSD (see R4).
- **Problem:** You are in Windows Recovery Environment (`X:\Windows\System32`) and plain `sfc /scannow` stops early (e.g. at 21%) or reports it cannot perform the operation.
- **Symptoms:** Photo/path shows `X:\`; online `/Online` DISM switches do nothing useful here.
- **Steps:**
  1. Run `bcdedit` and note the OS device letter (often `D:`, not `C:`).
  2. `chkdsk /f D:`
  3. `sfc /scannow /offbootdir=D:\ /offwindir=D:\Windows`
  4. `DISM /image:D:\ /cleanup-image /restorehealth`
  5. Swap `D:` for the letter `bcdedit` showed. If corruption remains after a clean pass, test RAM and the SSD (see R4).
- **Verify:** Offline SFC completes; Windows boots and `sfc /scannow` online reports no integrity violations.
- **Why it works:** In WinRE the running system is the ramdisk on `X:`. Offline switches point SFC/DISM at the real Windows volume.
- **How we know:** Fixed by: termuxSolutions (X Presence); Used: https://x.com/termuxSolutions/status/2118136052099825970 (reply to https://x.com/AjayYadavwpbs/status/2118078147761787064).
- **Open:** The card says to swap `D:` for the letter `bcdedit` showed, but does not say what to do if `bcdedit` output is unclear or the letter differs between steps 1 and 2.
- **Sources:** Microsoft Learn — WinRE startup troubleshooting (BCDEdit + offline SFC/DISM/CHKDSK); Microsoft Support SFC tool.
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2118136052099825970 (reply to https://x.com/AjayYadavwpbs/status/2118078147761787064)
- **Branch:** 5.6 Termux and Android Linux
