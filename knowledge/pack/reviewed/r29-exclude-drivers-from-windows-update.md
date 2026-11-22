# R29. Stop Windows Update from installing BIOS/driver packages
- **Problem:** Windows Update keeps pushing BIOS or OEM driver packages that break the system (or force a BIOS reflash).
- **Symptoms:** After a "driver" update, Wi-Fi dies, BIOS resets, or the PC becomes unstable; Pause Updates only lasts a week.
- **Steps:**
  1. On Windows Pro: `gpedit.msc` → Computer Configuration → Administrative Templates → Windows Components → Windows Update → Manage updates offered from Windows Update → **Do not include drivers with Windows Updates** = Enabled.
  2. On Home (no gpedit): use the same policy via registry (`HKLM\SOFTWARE\Policies\Microsoft\Windows\WindowsUpdate` → `ExcludeWUDriversInQualityUpdate` = 1 DWORD) or install a trusted Policy Plus / LGPO tool — then reboot.
  3. Still pause quality updates for a day or two around a manual BIOS flash from the board maker's USB stick.
- **Why it works:** Microsoft often ships OEM firmware/driver blobs as "updates"; excluding drivers leaves security patches while you control chipset/BIOS yourself.
- **Verify:** Settings → Windows Update → View update history no longer lists unexpected BIOS/driver packages after the next scan.
- **Sources:** Microsoft policy "ExcludeWUDriversInQualityUpdate"; board-maker BIOS flash docs
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2110470462375395468
- **Branch:** 5.6 Termux and Android Linux
