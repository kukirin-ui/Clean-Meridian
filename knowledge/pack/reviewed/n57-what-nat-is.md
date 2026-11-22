# What NAT is
- **Question:** What does NAT and NAPT do on a home router?
- **Also asked as:** What is NAT and NAPT on a home router?; How does NAT share one public IP among many devices?; What does NAPT track besides IP addresses?
- **Answer:** Basic NAT maps one private IPv4 address to one public IPv4 address, but home routers use NAPT (Network Address Port Translation, also called PAT) so dozens of private devices can share a single public IPv4 address. When an internal device sends an outbound packet, the router rewrites the source private IP and source port to its own public IP and an unused external port, saving that mapping in a translation table; replies arriving on that external port are looked up in the table and forwarded back to the internal device. Unsolicited inbound traffic is dropped because no table entry exists.
- **Problem:** What NAT (Network Address Translation) and NAPT (Network Address Port Translation) do on a home router.
- **Steps:**
  1. Basic NAT maps one private IPv4 address to one public IPv4 address.
  2. Home routers use NAPT (Network Address Port Translation, also called PAT), which lets dozens of private devices share a single public IPv4 address.
  3. When an internal device sends an outbound packet, the router rewrites the source private IP and source port to its own public IP and an unused external port, saving that mapping in a translation table.
  4. When replies arrive on that external port, the router looks up the table and forwards the packet back to the internal device.
  5. Unsolicited inbound traffic is dropped because no table entry exists.
- **Verify:** What extra information besides IP addresses does NAPT track to share one public IP among many devices? (Port numbers)
- **Why it works:** NAPT lets many private devices share one public IPv4 address by tracking source IP and source port and rewriting them to the router's public IP and an unused external port, with the translation table used to return replies to the correct internal device; unsolicited inbound traffic has no table entry and is dropped.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.7 Computer networking
- **Example:** A phone at `192.168.1.45:51234` queries `8.8.8.8:53`; the router translates the source to `203.0.113.10:40001` and routes the reply back to `192.168.1.45:51234`.
- **Common mistakes:** Treating NAT as a complete firewall replacement, or expecting port forwarding to work when an ISP uses CGNAT (carrier-grade NAT).
- **Check yourself:** What extra information besides IP addresses does NAPT track to share one public IP among many devices? (Port numbers)
- **Sources:** IETF RFC 3022, "Traditional IP Network Address Translator (Traditional NAT)", https://www.rfc-editor.org/rfc/rfc3022, 2001.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
