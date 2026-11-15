# How to boot into Safe Mode
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Problem:** Windows 10 or 11 crashes on startup or after a bad driver install and you need to boot into Safe Mode to repair it.
- **Steps:**
  1. Ensure you have your 48-digit BitLocker recovery key handy if BitLocker drive encryption is enabled, as Windows Recovery Environment may ask for it.
  2. On the Windows sign-in screen or Start power menu, hold down the `Shift` key while clicking Restart.
  3. When the blue Choose an option screen appears, click Troubleshoot > Advanced options > Startup Settings > Restart.
  4. After the PC reboots to the Startup Settings list, press `4` (or `F4`) for Safe Mode, or press `5` (or `F5`) for Safe Mode with Networking.
- **Why it works:** Safe Mode starts Windows with a minimal set of generic Microsoft drivers and disables third-party startup apps and services.
- **Stop when:** Windows loads the desktop with "Safe Mode" printed in all four corners of the screen.
- **Common mistakes:** Entering Startup Settings without having your BitLocker recovery key accessible, or using a PIN instead of your Microsoft account password if the PIN service is offline in Safe Mode.
- **Sources:** Microsoft Support, "Windows startup settings", https://support.microsoft.com/en-us/windows/windows-startup-settings-1af6ec8c-4d4a-4b23-adb7-e76eef0b847f, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
- **Area:** windows
