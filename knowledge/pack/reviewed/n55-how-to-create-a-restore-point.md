# How to create a restore point
- **Question:** How do I create a Windows restore point?
- **Also asked as:** how to create a restore point in Windows; create a restore point before installing a driver; Windows restore point error
- **Answer:** Open Start, type `Create a restore point`, and press Enter to open System Properties on the System Protection tab. Select your system drive (`C:`) in the Protection Settings list; if Protection says Off, click Configure, select Turn on system protection, allocate 5% to 10% disk space, and click OK. Click Create at the bottom of the System Protection tab, type a clear label (such as `Before GPU driver update`) and click Create.
- **Problem:** You are about to install a risky driver or edit the registry and want a Windows System Restore snapshot to roll back to if needed.
- **Steps:**
  1. Open Start, type `Create a restore point`, and press Enter to open System Properties on the System Protection tab.
  2. Select your system drive (`C:`) in the Protection Settings list; if Protection says Off, click Configure, select Turn on system protection, allocate 5% to 10% disk space, and click OK.
  3. Click Create at the bottom of the System Protection tab.
  4. Type a clear label (such as `Before GPU driver update`) and click Create.
- **Verify:** A dialog reports `The restore point was created successfully.`
- **Why it works:** Windows Volume Shadow Copy saves a snapshot of system files, installed drivers, and the Windows registry without affecting personal documents.
- **How we know:** Not recorded in the card.
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Stop when:** A dialog reports `The restore point was created successfully.`
- **Common mistakes:** Relying on System Restore as a backup for personal photos or documents—it only reverts system files and programs, never user files.
- **Sources:** Microsoft Support, "System Restore", https://support.microsoft.com/en-us/windows/system-restore-a5ae3ed9-07c4-fd56-45ee-096777ecd14e, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
