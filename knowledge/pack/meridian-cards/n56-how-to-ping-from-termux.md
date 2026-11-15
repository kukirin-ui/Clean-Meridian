# How to ping from Termux
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Problem:** You want to test network reachability and latency in milliseconds to an IP address or domain from Termux.
- **Steps:**
  1. Open Termux and run `ping -c 4 1.1.1.1` (if `ping` is not installed, run `pkg install iputils`).
  2. Always pass `-c 4` (count of 4 packets) so `ping` stops automatically instead of running indefinitely.
  3. Read the summary line at the bottom: `4 packets transmitted, 4 received, 0% packet loss` and `rtt min/avg/max` in ms.
  4. If `1.1.1.1` replies but `ping -c 4 example.com` fails with `Name or service not known`, the issue is DNS resolution rather than connectivity.
- **Why it works:** `ping` sends ICMP Echo Request packets and measures the round-trip time until Echo Reply packets return.
- **Stop when:** Four packets complete and the packet-loss and latency summary prints.
- **Common mistakes:** Running `ping 1.1.1.1` without `-c` and not knowing to press `Ctrl+C` (or `Volume Down + C`) to stop it.
- **Sources:** Linux man-pages, `ping(8)`, https://man7.org/linux/man-pages/man8/ping.8.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
- **Area:** termux
