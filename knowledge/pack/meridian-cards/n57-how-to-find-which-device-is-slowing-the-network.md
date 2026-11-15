# How to find which device is slowing the network
- **Kind:** method
- **Branch:** 5.7 Computer networking
- **Problem:** Internet speed suddenly drops across your home network and you want to identify which connected device is saturating your bandwidth.
- **Steps:**
  1. Open your router's admin web page (commonly `http://192.168.1.1` or `http://192.168.0.1`) or its companion mobile app and log in with the admin password.
  2. Navigate to Connected Devices, Traffic Monitor, or QoS (Quality of Service) statistics to view real-time upload and download rates in Mbps per device.
  3. Look for a device consuming close to your ISP plan's maximum upload or download speed (common culprits are cloud backups, game downloads, or 4K streams).
  4. If your router lacks per-device bandwidth meters, temporarily pause Wi-Fi on suspected devices one by one while running a speed test on a wired or nearby device.
- **Why it works:** Saturating either download or upload bandwidth fills router queues (bufferbloat), causing high latency and slow loads for every other device on the LAN.
- **Stop when:** You identify the high-traffic device and pause its download or apply a router bandwidth limit.
- **Common mistakes:** Checking only download speed when a saturated upload link (such as a phone backing up videos) is actually causing the slowdown.
- **Sources:** IETF RFC 7567, "IETF Recommendations Regarding Active Queue Management", https://www.rfc-editor.org/rfc/rfc7567, 2015.
- **As of:** 2026-11
- **Source check:** checked in a browser on 2026-11-15: the named RFC is about queue management, not about finding the device; no fitting source yet
- **Area:** reference
