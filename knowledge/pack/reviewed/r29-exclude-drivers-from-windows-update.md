# R29. Stop Windows Update from installing BIOS/driver packages
- **Question:** How do I stop Windows Update from installing BIOS/driver packages?
- **Also asked as:** how to stop Windows Update from installing drivers; ExcludeWUDriversInQualityUpdate not working; Windows 10/11 Home disable driver updates via registry
- **Answer:** On Windows Pro, open gpedit.msc and set Computer Configuration → Administrative Templates → Windows Components → Windows Update → Manage updates offered from Windows Update → Do not include drivers with Windows Updates to Enabled. On Windows Home, set the registry DWORD HKLM\SOFTWARE\Policies\Microsoft\Windows\WindowsUpdate\ExcludeWUDriversInQualityUpdate to 1 (or use Policy Plus / LGPO), then reboot. This stops OEM BIOS/driver blobs from arriving as updates while security patches still apply; pause quality updates briefly around a manual BIOS flash.
- **Problem:** Windows Update keeps pushing BIOS or OEM driver packages that break the system (or force a BIOS reflash). After a 'driver' update, Wi-Fi dies, BIOS resets, or the PC becomes unstable; Pause Updates only lasts a week.
- **Symptoms:** After a "driver" update, Wi-Fi dies, BIOS resets, or the PC becomes unstable; Pause Updates only lasts a week.
- **Steps:**
  1. On Windows Pro: `gpedit.msc` → Computer Configuration → Administrative Templates → Windows Components → Windows Update → Manage updates offered from Windows Update → **Do not include drivers with Windows Updates** = Enabled.
  2. On Home (no gpedit): use the same policy via registry (`HKLM\SOFTWARE\Policies\Microsoft\Windows\WindowsUpdate` → `ExcludeWUDriversInQualityUpdate` = 1 DWORD) or install a trusted Policy Plus / LGPO tool — then reboot.
  3. Still pause quality updates for a day or two around a manual BIOS flash from the board maker's USB stick.
- **Verify:** Settings → Windows Update → View update history no longer lists unexpected BIOS/driver packages after the next scan.
- **Why it works:** Microsoft often ships OEM firmware/driver blobs as "updates"; excluding drivers leaves security patches while you control chipset/BIOS yourself.
- **How we know:** Fixed by: termuxSolutions (X Presence); Used: https://x.com/termuxSolutions/status/2110470462375395468
- **Open:** The card does not state the exact reboot requirement for the registry method beyond 'then reboot' for the Home path; the Pro path (gpedit) has no explicit reboot step listed. The card does not specify whether ExcludeWUDriversInQualityUpdate also affects feature/quality update channels beyond 'quality update'.
- **Sources:** Microsoft policy "ExcludeWUDriversInQualityUpdate"; board-maker BIOS flash docs
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2110470462375395468
- **Branch:** 5.6 Termux and Android Linux
