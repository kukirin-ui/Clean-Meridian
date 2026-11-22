# How to boot into Safe Mode
- **Question:** How do I boot into Safe Mode on Windows 10 or 11?
- **Also asked as:** how to enter safe mode windows 10; safe mode not working after bad driver; boot into safe mode windows 11
- **Answer:** Hold `Shift` while clicking Restart at the sign-in or Start power menu, then choose Troubleshoot > Advanced options > Startup Settings > Restart, and press `4` (or `F4`) for Safe Mode or `5` (or `F5`) for Safe Mode with Networking. Have your 48-digit BitLocker recovery key ready if BitLocker encryption is enabled, and use your Microsoft account password instead of a PIN if the PIN service is offline in Safe Mode.
- **Problem:** Windows 10 or 11 crashes on startup or after a bad driver install and you need to boot into Safe Mode to repair it.
- **Steps:**
  1. Ensure you have your 48-digit BitLocker recovery key handy if BitLocker drive encryption is enabled, as Windows Recovery Environment may ask for it.
  2. On the Windows sign-in screen or Start power menu, hold down the `Shift` key while clicking Restart.
  3. When the blue Choose an option screen appears, click Troubleshoot > Advanced options > Startup Settings > Restart.
  4. After the PC reboots to the Startup Settings list, press `4` (or `F4`) for Safe Mode, or press `5` (or `F5`) for Safe Mode with Networking.
- **Verify:** Windows loads the desktop with "Safe Mode" printed in all four corners of the screen.
- **Why it works:** Safe Mode starts Windows with a minimal set of generic Microsoft drivers and disables third-party startup apps and services.
- **How we know:** Not recorded in the card.
- **Open:** The card does not state what to do if the 48-digit BitLocker recovery key is unavailable or incorrect. The card does not say what to do if pressing `4`/`5` or `F4`/`F5` does not bring up Safe Mode.
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Stop when:** Windows loads the desktop with "Safe Mode" printed in all four corners of the screen.
- **Common mistakes:** Entering Startup Settings without having your BitLocker recovery key accessible, or using a PIN instead of your Microsoft account password if the PIN service is offline in Safe Mode.
- **Sources:** Microsoft Support, "Windows startup settings", https://support.microsoft.com/en-us/windows/windows-startup-settings-1af6ec8c-4d4a-4b23-adb7-e76eef0b847f, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
