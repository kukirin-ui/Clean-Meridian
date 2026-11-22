# How to find devices on your network
- **Question:** How do I find devices on my network from Termux?
- **Also asked as:** find devices on my network; scan my local network for devices; list active devices on LAN
- **Answer:** Check your router's admin dashboard under DHCP Client List or Connected Devices for the most complete list, including sleeping phones. From Termux on the same Wi-Fi network, find your subnet with `ip addr`, install nmap with `pkg install nmap`, and run a ping sweep: `nmap -sn 192.168.1.0/24`. Read the list of responding IP addresses and MAC vendor names.
- **Problem:** You want a list of all active IP addresses and devices currently connected to your own local network.
- **Steps:**
  1. Only scan local networks you own or are authorized to administer.
  2. Check your router's admin dashboard under DHCP Client List or Connected Devices for the most complete list, including sleeping phones.
  3. From Termux on the same Wi-Fi network, find your subnet (for example `192.168.1.0/24`) with `ip addr`.
  4. Install nmap (`pkg install nmap`) and run a ping sweep: `nmap -sn 192.168.1.0/24`.
  5. Read the list of responding IP addresses and MAC vendor names.
- **Verify:** You have a list of active IP and MAC addresses on your LAN.
- **Why it works:** The router records every active DHCP lease, while `nmap -sn` sends ARP requests (on local Ethernet/Wi-Fi) and ICMP probes across the subnet to discover live hosts without scanning ports.
- **How we know:** Not recorded in the card.
- **Open:** Sleeping phones with power-saving Wi-Fi enabled may not answer every ping sweep, so they may be missed by `nmap -sn`. Android's randomized private MAC addresses may be mistaken for unknown intruders.
- **Kind:** method
- **Branch:** 5.7 Computer networking
- **Stop when:** You have a list of active IP and MAC addresses on your LAN.
- **Common mistakes:** Expecting sleeping phones with power-saving Wi-Fi enabled to answer every ping sweep, or mistaking Android's randomized private MAC addresses for unknown intruders.
- **Sources:** Nmap Project, "Host Discovery", https://nmap.org/book/man-host-discovery.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
