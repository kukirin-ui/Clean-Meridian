# What a default gateway is
- **Question:** What is a default gateway and why does a device need one to reach the internet?
- **Also asked as:** what is a default gateway; why does my device need a gateway; default gateway definition
- **Answer:** A default gateway is the router IP address to which a device sends packets whenever the destination IP address lies outside its own local subnet. The device applies its subnet mask to compare its own network prefix with the destination prefix; if they differ, it forwards the packet to the default gateway, which routes it toward the internet. Without a valid default gateway, a device can reach local neighbors on the same subnet but cannot reach external websites.
- **Problem:** What a default gateway is and why a device needs one to reach the internet.
- **Steps:**
  1. A device applies its subnet mask to compare its own network prefix with the destination prefix.
  2. If the prefixes match, the device sends the packet directly over the local link.
  3. If the prefixes differ, the device forwards the packet to the default gateway, which routes it toward the internet.
  4. Without a valid default gateway, the device can reach local neighbors on the same subnet but cannot reach external websites.
- **Why it works:** A default gateway is the router IP address to which a device sends packets whenever the destination IP address lies outside its own local subnet; the device applies its subnet mask to compare its own network prefix with the destination prefix, and if they differ it forwards the packet to the default gateway, which routes it toward the internet.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.7 Computer networking
- **Example:** A laptop at 192.168.1.20/24 wants to reach 8.8.8.8. Because 8.8.8.8 is outside 192.168.1.0/24, the laptop sends the frame to its gateway 192.168.1.1.
- **Common mistakes:** Setting the gateway to the device’s own IP address, or entering a gateway IP from a different subnet.
- **Check yourself:** If a device has no default gateway, can it still reach other devices on the same subnet? (Yes)
- **Sources:** IETF RFC 1122, "Requirements for Internet Hosts -- Communication Layers", https://www.rfc-editor.org/rfc/rfc1122, 1989.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
