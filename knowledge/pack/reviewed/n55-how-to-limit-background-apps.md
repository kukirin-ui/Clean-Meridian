# How to limit background apps
- **Question:** How do I limit background apps on Windows 10 or 11 to stop Store apps from draining battery or using data?
- **Also asked as:** how to stop Store apps from running in the background on Windows 10 or 11; disable background apps Windows 10 privacy setting; Windows background apps and your privacy
- **Answer:** Open Settings > Apps > Installed apps (Windows 11) or Settings > Privacy > Background apps (Windows 10), then set the app's Background apps permissions to Never (or Always if you need real-time notifications). This suspends the UWP/MSIX app's background tasks so it cannot wake the CPU or sync data while minimized.
- **Problem:** Installed Store apps are draining laptop battery or consuming data in the background on Windows 10 or 11.
- **Steps:**
  1. On Windows 11, open Settings > Apps > Installed apps.
  2. Click the three-dot (`...`) button next to an app (such as a weather, news, or messaging app) and select Advanced options.
  3. Under Background apps permissions, change the dropdown from Power optimized to Never (or Always if you need real-time notifications from that app).
  4. On Windows 10, open Settings > Privacy > Background apps to toggle individual apps or all background apps off at once.
- **Verify:** Background apps permissions for the chosen app shows Never.
- **Why it works:** Restricting background permissions suspends UWP/MSIX app background tasks, preventing them from waking the CPU or syncing data while minimized.
- **How we know:** Not recorded in the card.
- **Open:** The card says to set the dropdown from Power optimized to Never, but does not say what the current default is on a given machine; if the dropdown already shows Never, the step is already satisfied. Setting Background apps permissions to Never for messaging, email, or alarm apps prevents notifications from arriving until the app is manually opened.
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Stop when:** Background apps permissions for the chosen app shows Never.
- **Common mistakes:** Setting Background apps permissions to Never for messaging, email, or alarm apps, which prevents notifications from arriving until you manually open the app.
- **Sources:** Microsoft Support, "Windows background apps and your privacy", https://support.microsoft.com/en-us/windows/windows-background-apps-and-your-privacy-83f2de44-d2d9-2b29-4649-2afe0913360a, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
