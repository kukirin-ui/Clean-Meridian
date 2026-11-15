# How to check disk health (chkdsk)
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Problem:** You suspect filesystem corruption or bad sectors on a Windows drive and want to check it with `chkdsk` (Check Disk).
- **Steps:**
  1. Back up important files first if the drive is making unusual noises or disconnecting, as heavy disk scans can stress a failing drive.
  2. Open Command Prompt as Administrator.
  3. Run a read-only scan first without modifying anything: `chkdsk C:` (replace `C:` with your target drive letter).
  4. If errors are found on a non-system drive, run `chkdsk D: /f` to fix filesystem errors (or `/r` to also locate bad sectors).
  5. For the system `C:` drive, run `chkdsk C: /f`, type `Y` when asked to schedule the scan on next restart, and reboot the PC.
- **Why it works:** `chkdsk` verifies NTFS or FAT filesystem metadata, directory indexes, and cluster allocation tables, marking unreadable sectors so Windows stops writing to them.
- **Stop when:** `chkdsk` finishes and reports "Windows has scanned the file system and found no problems" or confirms repairs completed.
- **Common mistakes:** Confusing filesystem repair (`chkdsk`) with hardware SMART health diagnostics—a drive with clean NTFS metadata can still fail mechanically.
- **Sources:** Microsoft Learn, "chkdsk", https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/chkdsk, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
- **Area:** windows
