# What to do when Windows update is stuck
- **Question:** What to do when Windows update is stuck?
- **Also asked as:** Windows update stuck at 0% or same percentage for hours; Windows 10/11 update fails with error code; Windows Update troubleshooter not working
- **Answer:** A Windows 10 or 11 update stuck at the same percentage or failing with an error code can be fixed by first waiting 30 to 60 minutes during major feature updates if the disk activity LED is blinking, then disconnecting external USB drives, SD cards, and docking stations and restarting the PC. If updates still fail, open Command Prompt as Administrator and run `DISM /Online /Cleanup-Image /RestoreHealth` followed by `sfc /scannow` to repair broken update components, then restart the PC and check for updates again in Settings > Windows Update.
- **Problem:** A Windows 10 or 11 update stays frozen at the same percentage for hours or fails repeatedly with an error code.
- **Steps:**
  1. Wait at least 30 to 60 minutes during major feature updates if the disk activity LED is blinking, as large updates unpack slowly.
  2. Disconnect external USB drives, SD cards, and docking stations, then restart the PC.
  3. Run the built-in troubleshooter: open Settings > System > Troubleshoot > Other troubleshooters, and click Run next to Windows Update.
  4. If updates still fail, open Command Prompt as Administrator and run `DISM /Online /Cleanup-Image /RestoreHealth` followed by `sfc /scannow` to repair broken update components.
  5. Restart the PC and check for updates again in Settings > Windows Update.
- **Verify:** Windows Update completes installation and shows "You're up to date."
- **Why it works:** Removing external USB devices prevents driver conflicts, and resetting Windows Update services or repairing the component store clears corrupted download caches.
- **How we know:** Not recorded in the card.
- **Open:** The card does not specify which Windows Update error codes are covered, nor a fallback if DISM or sfc also fail. The card warns against force-shutting down during the 'Working on updates' restart screen unless it has been completely frozen for several hours, but gives no exact time threshold for that.
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Stop when:** Windows Update completes installation and shows "You're up to date."
- **Common mistakes:** Holding the power button to force-shut down a PC during the "Working on updates" restart screen unless it has been completely frozen for several hours.
- **Sources:** Microsoft Support, "Troubleshoot problems updating Windows", https://support.microsoft.com/en-us/windows/troubleshoot-problems-updating-windows-188c2b0f-10a7-d72f-65b8-32d177eb136c, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
