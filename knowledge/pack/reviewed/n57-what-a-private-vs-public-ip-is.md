# What a private vs public IP is
- **Question:** What is a private IP address and what is a public IP address?
- **Also asked as:** what is a private IP address; what is a public IP address; why do home networks use private IPs
- **Answer:** A private IPv4 address is used only inside a local network, and internet routers drop packets carrying private destinations. The three RFC 1918 private ranges are 10.0.0.0/8, 172.16.0.0/12 (172.16.0.0 to 172.31.255.255), and 192.168.0.0/16. A public IP address is globally routable on the internet and is assigned by an internet service provider (ISP). Most home routers assign private addresses to local devices and use network address port translation (NAPT) so many devices share one public IPv4 address.
- **Problem:** What a private IP address is, what a public IP address is, and why home networks use both.
- **Steps:**
  1. Check the card's Explanation: a private IPv4 address is used only inside a local network, and internet routers drop packets carrying private destinations.
  2. Check the card's Explanation: the three RFC 1918 private ranges are 10.0.0.0/8, 172.16.0.0/12 (172.16.0.0 to 172.31.255.255), and 192.168.0.0/16.
  3. Check the card's Explanation: a public IP address is globally routable on the internet and is assigned by an internet service provider (ISP).
  4. Check the card's Explanation: most home routers assign private addresses to local devices and use network address port translation (NAPT) so many devices share one public IPv4 address.
  5. Check the card's Example: a phone shows 192.168.1.45 (private); the router's WAN side shows 203.0.113.10 (public); outbound traffic from the phone is rewritten by the router to use 203.0.113.10.
  6. Check the card's Check yourself: 10.1.2.3 is a private address.
- **Verify:** Is 10.1.2.3 a private or public address? (Private)
- **Why it works:** A private IPv4 address is used only inside a local network, and internet routers drop packets carrying private destinations; the three RFC 1918 private ranges are 10.0.0.0/8, 172.16.0.0/12 (172.16.0.0 to 172.31.255.255), and 192.168.0.0/16, while a public IP address is globally routable on the internet and is assigned by an internet service provider (ISP). Most home routers assign private addresses to local devices and use network address port translation (NAPT) so many devices share one public IPv4 address.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.7 Computer networking
- **Example:** A phone shows 192.168.1.45 (private). The router’s WAN side shows 203.0.113.10 (public). Outbound traffic from the phone is rewritten by the router to use 203.0.113.10.
- **Common mistakes:** Thinking a private address can be reached directly from the internet without port forwarding. Confusing the router’s LAN address with its WAN public address.
- **Check yourself:** Is 10.1.2.3 a private or public address? (Private)
- **Sources:** IETF RFC 1918, "Address Allocation for Private Internets", https://www.rfc-editor.org/rfc/rfc1918, 1996.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
