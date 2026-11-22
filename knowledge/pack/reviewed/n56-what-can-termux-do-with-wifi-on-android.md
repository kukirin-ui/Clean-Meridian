# What can Termux do with Wi-Fi on Android?
- **Question:** What can Termux do with Wi-Fi on Android?
- **Also asked as:** termux-wifi-connectioninfo not working; can Termux join Wi-Fi networks; Termux wifi scaninfo error
- **Answer:** Unprivileged Termux cannot select or join arbitrary Wi-Fi SSIDs from standard Linux tools like `iw` or `wpa_supplicant` because Android restricts raw wireless interface control to the OS. Install the `termux-api` package and the companion Termux:API Android app (with location and nearby-device permissions granted), then use `termux-wifi-connectioninfo` to read connection metadata, `termux-wifi-scaninfo` to scan nearby networks, and `termux-wifi-enable true|false` to toggle the Wi-Fi radio. On Android 10 and newer, background apps cannot silently switch saved networks without user confirmation through Android Settings.
- **Problem:** Whether Termux can scan, toggle, or join Wi-Fi networks from the command line on Android.
- **Steps:**
  1. Install the `termux-api` package.
  2. Install the companion Termux:API Android app and grant location and nearby-device permissions.
  3. Run `termux-wifi-connectioninfo` to read connection metadata (JSON showing SSID, BSSID, link speed in Mbps, and local IP address).
  4. Run `termux-wifi-scaninfo` to scan nearby networks.
  5. Run `termux-wifi-enable true|false` to toggle the Wi-Fi radio on or off.
- **Why it works:** Android restricts raw wireless interface control to the OS, so unprivileged Termux cannot use standard Linux tools like `iw` or `wpa_supplicant` to select or join arbitrary Wi-Fi SSIDs; the Termux:API add-on exposes the needed operations through `termux-wifi-connectioninfo`, `termux-wifi-scaninfo`, and `termux-wifi-enable true|false`.
- **How we know:** Not recorded in the card.
- **Open:** The card does not state which permissions the Termux:API app needs beyond 'location and nearby-device permissions granted'. The card does not say whether `termux-wifi-enable` requires the radio to already be on or any specific state.
- **Kind:** reference
- **Branch:** 5.6 Termux and Android Linux
- **Example:** Running `termux-wifi-connectioninfo` outputs JSON showing your current SSID, BSSID, link speed in Mbps, and local IP address.
- **Common mistakes:** Installing Linux wireless tools (`aircrack-ng`, `iw`) expecting monitor mode or SSID association on an unrooted phone.
- **Check yourself:** Which add-on is required to run `termux-wifi-connectioninfo` in Termux? (The `termux-api` package and Termux:API app)
- **Sources:** Termux Wiki, "Termux:API", https://wiki.termux.com/wiki/Termux:API, 2026; Android Developers, "Wi-Fi scanning overview", https://developer.android.com/develop/connectivity/wifi/wifi-scan, 2026.
- **As of:** 2026-11
- **Source check:** partly checked on 2026-11-15: 1 of 2 links opened; the rest block automated browsers
