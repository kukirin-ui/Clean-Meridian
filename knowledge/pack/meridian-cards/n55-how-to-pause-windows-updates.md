# How to pause Windows updates
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Problem:** You want to temporarily delay automatic Windows 10 or 11 updates during travel, exams, or a critical project.
- **Steps:**
  1. Open Settings (`Win + I`) and click Windows Update.
  2. Next to Pause updates, select a duration from the dropdown (such as Pause for 1 week, up to a maximum of 5 weeks on Windows 11).
  3. Confirm that the top status banner changes to "Updates paused until [date]."
  4. Click Resume updates whenever you are ready to install pending security patches.
- **Why it works:** Windows Update suspends downloading and scheduling restarts for cumulative quality and feature updates until the selected date expires, after which Windows must install updates before allowing another pause.
- **Stop when:** Windows Update displays the paused-until date.
- **Common mistakes:** Leaving updates paused for weeks on a shared or public network and missing critical zero-day security patches.
- **Sources:** Microsoft Support, "Manage updates in Windows", https://support.microsoft.com/en-us/windows/manage-updates-in-windows-643e9ea7-3cf6-7da6-a25c-95d4f7f099fe, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
- **Area:** windows
