# How to change power plan
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Problem:** You want to adjust Windows 10 or 11 power behavior to extend laptop battery life or maximize CPU performance.
- **Steps:**
  1. On Windows 11, open Settings > System > Power & battery, click the Power mode dropdown, and choose Best power efficiency, Balanced, or Best performance.
  2. On Windows 10, click the battery icon on the taskbar and drag the slider between Better battery and Best performance.
  3. For classic power plans (such as High performance or custom sleep timers), open Control Panel > Hardware and Sound > Power Options and select a plan.
  4. Click Change plan settings next to your active plan to adjust screen-off and sleep timeouts in minutes.
- **Why it works:** Power modes adjust Windows processor scheduling, CPU boost frequency thresholds, and background task throttling to trade off watt draw against responsiveness.
- **Stop when:** Power & battery settings or Control Panel Power Options displays your chosen mode.
- **Common mistakes:** Leaving a laptop on Best performance while unplugged on battery, which prevents CPU idle states and drains battery much faster.
- **Sources:** Microsoft Support, "Change the power mode for your Windows PC", https://support.microsoft.com/en-us/windows/change-the-power-mode-for-your-windows-pc-c2aff038-22c9-f46d-5ca0-78696fdf2de8, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
- **Area:** windows
