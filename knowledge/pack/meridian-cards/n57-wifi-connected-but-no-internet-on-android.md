# Wi-Fi connected but no internet on Android
- **Kind:** method
- **Branch:** 5.7 Computer networking
- **Problem:** Android displays "Connected, no internet" under a Wi-Fi network and web pages fail to load.
- **Steps:**
  1. Open a browser and load a plain HTTP page (such as `http://neverssl.com`) to trigger any hotel or public Wi-Fi captive portal login screen.
  2. Test whether other devices on the same Wi-Fi network can load websites to isolate a router or ISP (internet service provider) outage.
  3. Open Android Settings, tap Network & internet, tap Internet, tap the gear icon next to the network, tap Forget, then reconnect with the password.
  4. In Termux, run `ping -c 3 1.1.1.1` to test IP reachability, then run `nslookup example.com` (from `pkg install dnsutils`) to test name resolution separately.
  5. If IP reachability works across multiple hosts while `nslookup` fails, set Private DNS in Network & internet to `one.one.one.one` or `dns.google`.
- **Why it works:** Separating captive portals, upstream ISP outages, IP routing, and DNS resolution prevents changing settings when the router itself is offline.
- **Stop when:** Web pages load normally or you have confirmed the outage is upstream at the router or ISP.
- **Common mistakes:** Assuming a failed ping to `1.1.1.1` proves no internet when a network blocks ICMP packets, or changing Private DNS on a managed network that requires its local resolver.
- **Sources:** Google, "Fix Wi-Fi connection problems", https://support.google.com/android/answer/9075847, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
- **Area:** reference
