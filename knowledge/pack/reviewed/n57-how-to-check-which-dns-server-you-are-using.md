# How to check which DNS server you are using
- **Question:** How do I check which DNS server my device is using?
- **Also asked as:** how to find my DNS server on Android; what DNS server is my phone using; check DNS resolver in Termux
- **Answer:** On Android, open Settings > Network & internet > Private DNS to see a custom hostname, then check the connected Wi-Fi details for DHCP DNS addresses. In Termux, install `pkg install dnsutils` and run `nslookup example.com`; the `Server:` line shows the active resolver IP. On Windows 10/11, run `ipconfig /all` and read the `DNS Servers` lines under the active adapter; on Linux, run `resolvectl status` or inspect `/etc/resolv.conf`.
- **Problem:** You want to find which DNS (Domain Name System) resolver IP address or hostname your device queries for domain lookups.
- **Steps:**
  1. On Android: open Settings, tap Network & internet, tap Private DNS to check if a custom hostname is active, then tap Internet and your connected Wi-Fi network details to view DHCP DNS addresses.
  2. In Termux: install `dnsutils` (`pkg install dnsutils`) and run `nslookup example.com`; the `Server:` line shows the active resolver IP.
  3. On Windows 10 or 11: open Command Prompt and run `ipconfig /all`, then read the `DNS Servers` lines under your active adapter.
  4. On Linux: run `resolvectl status` or inspect `/etc/resolv.conf`.
- **Verify:** You have read the active resolver IP address or Private DNS hostname.
- **Why it works:** Operating systems store active resolver addresses per interface or apply a system-wide Private DNS setting. Querying with `nslookup` confirms which server actually answers.
- **How we know:** Not recorded in the card.
- **Open:** The card warns that legacy `getprop net.dns1` may be empty or ignore Private DNS on modern Android, so do not rely on it. The card notes the Android source is background, not a guide to this setting, so the Android steps rely on Settings UI rather than a documented property.
- **Kind:** method
- **Branch:** 5.7 Computer networking
- **Stop when:** You have read the active resolver IP address or Private DNS hostname.
- **Common mistakes:** Relying on legacy `getprop net.dns1` commands on modern Android versions, where those properties may be empty or ignore Private DNS.
- **Sources:** Microsoft, "ipconfig", https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig, 2026; Android Open Source Project, "DNS Resolver", https://source.android.com/docs/core/ota/modular-system/dns-resolver, 2026.
- **As of:** 2026-11
- **Source check:** checked in a browser on 2026-11-15: the Android source is background, not a guide to this setting
