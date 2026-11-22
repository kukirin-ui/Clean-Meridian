# What port forwarding is and when to use it
- **Question:** What is port forwarding and when do I need it on my router?
- **Also asked as:** what is port forwarding and when do I need it; router port forwarding explained; port forwarding security risks
- **Answer:** Port forwarding is a NAT router rule that sends unsolicited incoming internet traffic on a specific public port to a chosen private IP address and port on your local network. It is needed only when an external device must initiate a connection to a self-hosted service such as a game server, SSH host, or VPN endpoint inside your LAN. Keep the service patched and use strong authentication or a private mesh VPN instead, because the rule exposes that internal service directly to automated internet scanners.
- **Problem:** What router port forwarding is, when it is required, and what security risks it introduces.
- **Steps:**
  1. Understand that port forwarding is a NAT router rule that directs unsolicited incoming internet traffic arriving on a specific public port to a chosen private IP address and port on your local network.
  2. Remember that by default, home routers block inbound connections because NAT has no mapping for them.
  3. Use port forwarding only when an external device must initiate a connection to a self-hosted service—such as a game server, SSH host, or VPN endpoint—inside your LAN.
  4. Keep the service patched and use strong authentication or a private mesh VPN instead, because it exposes that internal service directly to automated internet scanners.
  5. Note the example rule forwarding external TCP port `25565` to `192.168.1.50:25565` lets outside players join a Minecraft server hosted on that PC.
  6. Avoid common mistakes: leaving unused port-forward rules enabled after shutting down a server, or trying to port-forward behind an ISP using CGNAT (carrier-grade NAT).
- **Verify:** Check yourself: does port forwarding expose the target device's port to incoming traffic from the public internet? (Yes)
- **Why it works:** Port forwarding is a NAT router rule that directs unsolicited incoming internet traffic arriving on a specific public port to a chosen private IP address and port on your local network; by default, home routers block inbound connections because NAT has no mapping for them, so the rule is needed only when an external device must initiate a connection to a self-hosted service inside your LAN, and because it exposes that internal service directly to automated internet scanners, the service should be kept patched with strong authentication or a private mesh VPN.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.7 Computer networking
- **Example:** A rule forwarding external TCP port `25565` to `192.168.1.50:25565` lets outside players join a Minecraft server hosted on that PC.
- **Common mistakes:** Leaving unused port-forward rules enabled after shutting down a server, or trying to port-forward behind an ISP using CGNAT (carrier-grade NAT).
- **Check yourself:** Does port forwarding expose the target device's port to incoming traffic from the public internet? (Yes)
- **Sources:** IETF RFC 3022, "Traditional IP Network Address Translator (Traditional NAT)", https://www.rfc-editor.org/rfc/rfc3022, 2001.
- **As of:** 2026-11
- **Source check:** checked in a browser on 2026-11-15: the RFC is background on NAT; port forwarding itself has no source yet
