# How to ping from Termux
- **Question:** How to ping from Termux?
- **Also asked as:** how to ping from termux; ping not installed termux; ping example.com name or service not known termux
- **Answer:** Run `ping -c 4 1.1.1.1` in Termux; if `ping` is missing, install it with `pkg install iputils`. Always pass `-c 4` so ping stops after four packets instead of running indefinitely. If `1.1.1.1` replies but `ping -c 4 example.com` fails with `Name or service not known`, the issue is DNS resolution rather than connectivity.
- **Problem:** You want to test network reachability and latency in milliseconds to an IP address or domain from Termux.
- **Steps:**
  1. Open Termux and run `ping -c 4 1.1.1.1` (if `ping` is not installed, run `pkg install iputils`).
  2. Always pass `-c 4` (count of 4 packets) so `ping` stops automatically instead of running indefinitely.
  3. Read the summary line at the bottom: `4 packets transmitted, 4 received, 0% packet loss` and `rtt min/avg/max` in ms.
  4. If `1.1.1.1` replies but `ping -c 4 example.com` fails with `Name or service not known`, the issue is DNS resolution rather than connectivity.
- **Verify:** Four packets complete and the packet-loss and latency summary prints.
- **Why it works:** `ping` sends ICMP Echo Request packets and measures the round-trip time until Echo Reply packets return.
- **How we know:** Not recorded in the card.
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Stop when:** Four packets complete and the packet-loss and latency summary prints.
- **Common mistakes:** Running `ping 1.1.1.1` without `-c` and not knowing to press `Ctrl+C` (or `Volume Down + C`) to stop it.
- **Sources:** Linux man-pages, `ping(8)`, https://man7.org/linux/man-pages/man8/ping.8.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
