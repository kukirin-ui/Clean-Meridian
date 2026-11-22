# How to check your IP in Termux
- **Question:** How do I check my IP address in Termux?
- **Also asked as:** how to find my local IP address in Termux; what is my phone's IP address on Wi-Fi; check IP address Termux wlan0
- **Answer:** Run `ip -brief addr` in Termux and read the IPv4 address next to the active interface such as `wlan0` (Wi-Fi) or `rmnet_data0` (mobile data); if `ip` is missing, install it with `pkg install iproute2`. To see the public WAN IP, run `curl -s https://ifconfig.me` after `pkg install curl`.
- **Problem:** You want to find your Android phone's local Wi-Fi or mobile IP address from Termux.
- **Steps:**
  1. Open Termux and run `ip -brief addr` (if `ip` is missing, install it with `pkg install iproute2`).
  2. Find the active interface—typically `wlan0` for Wi-Fi or `rmnet_data0` for mobile data—and read the IPv4 address after `UP` (for example `192.168.1.45/24`).
  3. Alternatively, install `net-tools` (`pkg install net-tools`) and run `ifconfig wlan0`.
  4. To check your public WAN IP seen by external servers, run `curl -s https://ifconfig.me` (from `pkg install curl`).
- **Verify:** You see the local IPv4 address next to `wlan0` (or your public IP from `curl`).
- **Why it works:** `ip addr` queries the Linux kernel's network interface table, showing the exact local IP assigned to the phone's Wi-Fi adapter.
- **How we know:** Not recorded in the card.
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Stop when:** You see the local IPv4 address next to `wlan0` (or your public IP from `curl`).
- **Common mistakes:** Reading `127.0.0.1` under the `lo` (loopback) interface instead of `wlan0`.
- **Sources:** Linux man-pages, `ip-address(8)`, https://man7.org/linux/man-pages/man8/ip-address.8.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
