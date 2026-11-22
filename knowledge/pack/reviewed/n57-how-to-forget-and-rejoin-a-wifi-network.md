# How to forget and rejoin a Wi-Fi network
- **Question:** How do I forget and rejoin a Wi-Fi network on Android?
- **Also asked as:** forget wifi network android; wifi won't connect after password change; delete saved wifi network android
- **Answer:** Open Android Settings, go to Network & internet (or Connections on Samsung), then tap Internet (or Wi-Fi) and the gear icon next to the saved network name. Tap Forget to delete the stored passphrase and DHCP configuration, wait 5 seconds for the network to appear in the scan list, then tap its name, enter the current password, and tap Connect.
- **Problem:** A saved Wi-Fi network fails to authenticate or keeps stale IP settings after a router password or security change, and you need to remove its saved profile.
- **Steps:**
  1. Open Android Settings and tap Network & internet (or Connections on Samsung devices).
  2. Tap Internet (or Wi-Fi), then tap the gear icon next to the saved network name.
  3. Tap Forget (or Forget network) to delete the stored passphrase and DHCP configuration.
  4. Wait 5 seconds for the network to appear in the available scan list, tap its name, enter the current password, and tap Connect.
- **Verify:** The status under the network name shows Connected and web pages load.
- **Why it works:** Forgetting deletes the saved security credentials, randomized MAC preference, and cached IP lease parameters for that SSID, forcing a clean authentication handshake.
- **How we know:** Not recorded in the card.
- **Open:** The card does not mention a command-line or Termux alternative, so if you need to forget a network from a terminal the card provides no method. The card's 'Stop when' condition is the status showing Connected and web pages loading, but it does not say what to do if the network still does not appear after forgetting.
- **Kind:** method
- **Branch:** 5.7 Computer networking
- **Stop when:** The status under the network name shows Connected and web pages load.
- **Common mistakes:** Typing the new password with a leading or trailing space, or forgetting a network when you do not have the password written down.
- **Sources:** Google, "Connect to Wi-Fi networks on your Android device", https://support.google.com/android/answer/9075847, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
