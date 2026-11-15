# How to free up disk space
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Problem:** Your Windows 10 or 11 drive is nearly full and you need to reclaim storage safely.
- **Steps:**
  1. Open Settings, select System, then select Storage.
  2. Click Temporary files and wait for Windows to calculate category sizes.
  3. Check safe system categories such as Windows Update Cleanup, Delivery Optimization Files, and Thumbnails, while unchecking Downloads unless you have reviewed its contents.
  4. Click Remove files to delete the selected items.
  5. Open Installed apps (or Apps & features), sort by Size, and uninstall large programs you no longer use.
- **Why it works:** Windows isolates cached update installers, shader caches, and temporary logs that can be deleted safely without affecting installed programs or personal folders.
- **Stop when:** Storage settings shows sufficient free gigabytes (keep at least 10% to 15% of an SSD free for performance).
- **Common mistakes:** Checking the Downloads box inside Temporary files without realizing it deletes personal downloaded files.
- **Sources:** Microsoft Support, "Free up drive space in Windows", https://support.microsoft.com/en-us/windows/free-up-drive-space-in-windows-85529ccb-c365-490d-b548-831022bc9b32, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
- **Area:** windows
