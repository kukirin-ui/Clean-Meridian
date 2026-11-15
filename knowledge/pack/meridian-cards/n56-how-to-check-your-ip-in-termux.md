# How to check your IP in Termux
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Problem:** You want to find your Android phone's local Wi-Fi or mobile IP address from Termux.
- **Steps:**
  1. Open Termux and run `ip -brief addr` (if `ip` is missing, install it with `pkg install iproute2`).
  2. Find the active interface—typically `wlan0` for Wi-Fi or `rmnet_data0` for mobile data—and read the IPv4 address after `UP` (for example `192.168.1.45/24`).
  3. Alternatively, install `net-tools` (`pkg install net-tools`) and run `ifconfig wlan0`.
  4. To check your public WAN IP seen by external servers, run `curl -s https://ifconfig.me` (from `pkg install curl`).
- **Why it works:** `ip addr` queries the Linux kernel's network interface table, showing the exact local IP assigned to the phone's Wi-Fi adapter.
- **Stop when:** You see the local IPv4 address next to `wlan0` (or your public IP from `curl`).
- **Common mistakes:** Reading `127.0.0.1` under the `lo` (loopback) interface instead of `wlan0`.
- **Sources:** Linux man-pages, `ip-address(8)`, https://man7.org/linux/man-pages/man8/ip-address.8.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
- **Area:** termux
