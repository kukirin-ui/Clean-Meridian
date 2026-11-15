# How to limit background apps
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Problem:** Installed Store apps are draining laptop battery or consuming data in the background on Windows 10 or 11.
- **Steps:**
  1. On Windows 11, open Settings > Apps > Installed apps.
  2. Click the three-dot (`...`) button next to an app (such as a weather, news, or messaging app) and select Advanced options.
  3. Under Background apps permissions, change the dropdown from Power optimized to Never (or Always if you need real-time notifications from that app).
  4. On Windows 10, open Settings > Privacy > Background apps to toggle individual apps or all background apps off at once.
- **Why it works:** Restricting background permissions suspends UWP/MSIX app background tasks, preventing them from waking the CPU or syncing data while minimized.
- **Stop when:** Background apps permissions for the chosen app shows Never.
- **Common mistakes:** Setting Background apps permissions to Never for messaging, email, or alarm apps, which prevents notifications from arriving until you manually open the app.
- **Sources:** Microsoft Support, "Windows background apps and your privacy", https://support.microsoft.com/en-us/windows/windows-background-apps-and-your-privacy-83f2de44-d2d9-2b29-4649-2afe0913360a, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
- **Area:** windows
