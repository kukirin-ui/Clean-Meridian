# How to check disk health (chkdsk)
- **Question:** How do I check disk health with chkdsk on Windows?
- **Also asked as:** how to check disk health on Windows; chkdsk not working; check bad sectors Windows
- **Answer:** Run `chkdsk C:` as Administrator for a read-only scan; if errors are found, run `chkdsk D: /f` (or `/r` to also locate bad sectors), and for the system `C:` drive run `chkdsk C: /f` and reboot to schedule the scan.
- **Problem:** You suspect filesystem corruption or bad sectors on a Windows drive and want to check it with `chkdsk` (Check Disk).
- **Steps:**
  1. Back up important files first if the drive is making unusual noises or disconnecting, as heavy disk scans can stress a failing drive.
  2. Open Command Prompt as Administrator.
  3. Run a read-only scan first without modifying anything: `chkdsk C:` (replace `C:` with your target drive letter).
  4. If errors are found on a non-system drive, run `chkdsk D: /f` to fix filesystem errors (or `/r` to also locate bad sectors).
  5. For the system `C:` drive, run `chkdsk C: /f`, type `Y` when asked to schedule the scan on next restart, and reboot the PC.
- **Verify:** `chkdsk` finishes and reports "Windows has scanned the file system and found no problems" or confirms repairs completed.
- **Why it works:** `chkdsk` verifies NTFS or FAT filesystem metadata, directory indexes, and cluster allocation tables, marking unreadable sectors so Windows stops writing to them.
- **How we know:** Not recorded in the card.
- **Open:** The card does not state which drive letter to use beyond `C:` and `D:`; confirm the target drive letter before running. The card warns that clean NTFS metadata does not rule out mechanical failure, so chkdsk alone is not a full hardware health check.
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Stop when:** `chkdsk` finishes and reports "Windows has scanned the file system and found no problems" or confirms repairs completed.
- **Common mistakes:** Confusing filesystem repair (`chkdsk`) with hardware SMART health diagnostics—a drive with clean NTFS metadata can still fail mechanically.
- **Sources:** Microsoft Learn, "chkdsk", https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/chkdsk, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
