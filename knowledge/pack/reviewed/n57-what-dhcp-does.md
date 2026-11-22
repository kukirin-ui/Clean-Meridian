# What DHCP does
- **Question:** What does DHCP do and why do devices get network addresses automatically?
- **Also asked as:** what does DHCP do; how does DHCP assign IP addresses; what is a DHCP lease
- **Answer:** DHCP is a network protocol that assigns IP addresses and network settings automatically when a device joins a network. A DHCP server, commonly built into your home router, manages a pool of available IP addresses; when a device connects it broadcasts a DHCP Discover request, the server offers an address, the device requests it, and the server acknowledges a time-limited lease that the device renews before it expires. Besides the IP address, the server also delivers the subnet mask, default gateway, and DNS server addresses.
- **Problem:** What DHCP (Dynamic Host Configuration Protocol) does and why devices get network addresses automatically.
- **Steps:**
  1. Understand that DHCP is a network protocol that assigns IP addresses and network settings automatically when a device joins a network.
  2. Know that a DHCP server, commonly built into your home router, manages a pool of available IP addresses.
  3. When a device connects, it broadcasts a DHCP Discover request.
  4. The server offers an address, the device requests it, and the server acknowledges a time-limited lease.
  5. Before the lease expires, the device renews it.
  6. Note that DHCP also delivers the subnet mask, default gateway, and DNS server addresses.
  7. Example: a phone joining home Wi-Fi gets 192.168.1.50 with a 24-hour lease, subnet mask 255.255.255.0, gateway 192.168.1.1, and DNS 1.1.1.1.
  8. Avoid common mistakes: do not assume a DHCP-assigned address never changes, and remember that exhausting the router's DHCP address pool prevents new devices from connecting.
- **Verify:** Check yourself: what network settings does a DHCP server send besides an IP address? (Subnet mask, default gateway, and DNS servers)
- **Why it works:** DHCP automates address assignment through a Discover-offer-request-acknowledge exchange with a time-limited lease that the device renews before expiry, and the server also supplies the subnet mask, default gateway, and DNS server addresses.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.7 Computer networking
- **Example:** A phone joins home Wi-Fi. The router offers 192.168.1.50 with a 24-hour lease, subnet mask 255.255.255.0, gateway 192.168.1.1, and DNS 1.1.1.1.
- **Common mistakes:** Thinking a DHCP-assigned address never changes. Forgetting that exhausting the router's DHCP address pool prevents new devices from connecting.
- **Check yourself:** What network settings does a DHCP server send besides an IP address? (Subnet mask, default gateway, and DNS servers)
- **Sources:** IETF RFC 2131, "Dynamic Host Configuration Protocol", https://www.rfc-editor.org/rfc/rfc2131, 1997.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
