# How to reset network adapters
- **Question:** How do I reset network adapters in Windows 10 or 11 to fix Wi-Fi or Ethernet not connecting?
- **Also asked as:** reset network adapters Windows 10; Network reset not working; Wi-Fi adapter won't connect after VPN
- **Answer:** Run Network reset in Settings > Network & internet > Advanced network settings: click Network reset, read the warning, click Reset now, then Yes. Windows will restart your PC after 5 minutes (or restart manually when prompted); after rebooting, rejoin your Wi-Fi network by selecting it and entering the password. Note that this deletes all saved Wi-Fi passwords and may require reinstalling third-party VPN client software.
- **Problem:** Wi-Fi or Ethernet adapters in Windows 10 or 11 stop connecting after VPN changes, driver glitches, or corrupted TCP/IP settings.
- **Steps:**
  1. Open Settings, select Network & internet, and click Advanced network settings (on Windows 10, scroll down on the Status page).
  2. Click Network reset, read the warning, and click Reset now, then Yes.
  3. Wait for Windows to automatically restart your PC after 5 minutes (or restart manually once prompted).
  4. After rebooting, rejoin your Wi-Fi network by selecting it and entering the password.
- **Verify:** Your network adapter reconnects to Wi-Fi or Ethernet and loads web pages normally.
- **Why it works:** Network reset removes and reinstalls all network adapters and resets TCP/IP, Winsock, firewall network profiles, and virtual VPN adapters back to factory defaults.
- **How we know:** Not recorded in the card.
- **Open:** The card says to wait for Windows to automatically restart after 5 minutes or restart manually once prompted, but does not say how to trigger the manual restart. The card does not state whether Network reset is available on all Windows 10/11 editions or whether it requires admin rights.
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Stop when:** Your network adapter reconnects to Wi-Fi or Ethernet and loads web pages normally.
- **Common mistakes:** Running Network reset without realizing it deletes all saved Wi-Fi passwords and may require reinstalling third-party VPN client software.
- **Sources:** Microsoft Support, "Fix Wi-Fi connection issues in Windows", https://support.microsoft.com/en-us/windows/fix-wi-fi-connection-issues-in-windows-9424a1f7-6a3b-65a6-4d78-7f07eee84d2c, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
