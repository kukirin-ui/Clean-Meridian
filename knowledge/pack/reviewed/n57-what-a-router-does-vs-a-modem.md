# What a router does vs a modem
- **Question:** What does a modem, a fibre ONT, and a router each do in a home internet connection?
- **Also asked as:** What does a modem do vs a router?; What is an ONT or ONU in a fibre connection?; What does a fibre ONT convert?
- **Answer:** A modem converts analog signals from a coaxial cable or DSL (telephone) line into digital Ethernet frames for your network; on fibre-to-the-home connections, an ONT (optical network terminal) or ONU (optical network unit) performs the equivalent job by converting optical light pulses into Ethernet. A router sits behind the modem or ONT, receives the ISP's (internet service provider's) WAN IP address, assigns private IP addresses to local devices via DHCP, and directs packets between your home network and the internet. Many ISPs supply a single gateway box that combines a modem or ONT with a router and Wi-Fi access point.
- **Problem:** What a modem, a fibre ONT (optical network terminal), and a router each do in a home internet connection.
- **Steps:**
  1. A modem converts analog signals from a coaxial cable or DSL (telephone) line into digital Ethernet frames for your network.
  2. On fibre-to-the-home connections, an ONT (optical network terminal) or ONU (optical network unit) performs the equivalent job by converting optical light pulses into Ethernet.
  3. A router sits behind the modem or ONT, receives the ISP's (internet service provider's) WAN IP address, assigns private IP addresses to local devices via DHCP, and directs packets between your home network and the internet.
  4. Many ISPs supply a single gateway box that combines a modem or ONT with a router and Wi-Fi access point.
- **Why it works:** The explanation states the roles directly: the modem/ONT converts the incoming line signal (analog coax/DSL or optical light) into Ethernet frames, and the router behind it gets the ISP's WAN IP, does DHCP for private addresses, and routes packets between the home network and the internet.
- **How we know:** Not recorded in the card.
- **Open:** The card's own source check says the cited NETGEAR article is about provider compatibility, not about what the two devices do, so it does not support the explanation; no better source is given.
- **Kind:** reference
- **Branch:** 5.7 Computer networking
- **Example:** A fibre ONT converts light from the wall outlet to an Ethernet cable plugged into a router's WAN port; the router holds the public IP `203.0.113.10` and gives phones private `192.168.1.x` addresses.
- **Common mistakes:** Calling a fibre ONT a cable modem, or plugging a PC directly into a standalone modem/ONT without a router firewall.
- **Check yourself:** Which device translates optical light signals from a fibre line into Ethernet? (An ONT or ONU)
- **Sources:** NETGEAR Support, "Which Internet service providers are compatible with NETGEAR routers?", https://kb.netgear.com/000065704/, 2026.
- **As of:** 2026-11
- **Source check:** checked in a browser on 2026-11-15: the named NETGEAR article is about provider compatibility, not about what the two devices do; needs a better source
