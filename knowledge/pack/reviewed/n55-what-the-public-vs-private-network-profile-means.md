# What the public vs private network profile means
- **Question:** What do the Public and Private network profiles mean in Windows Defender Firewall, and which one should I choose?
- **Also asked as:** what is the difference between public and private network profile in Windows Defender Firewall; which Windows network profile blocks file and printer sharing; how to change Wi-Fi network profile type in Windows
- **Answer:** Windows assigns either a Public or Private firewall profile when it connects to a new Wi-Fi or Ethernet network. The Public profile is the default for untrusted networks such as cafes, airports, and hotels: it hides your PC from network discovery and blocks inbound connections for file and printer sharing. The Private profile is meant for trusted home or office networks and allows network discovery so your PC can see and share files, media, and printers with other local devices. You can switch profiles anytime under Settings > Network & internet > Wi-Fi (or Ethernet) > Network profile type.
- **Problem:** What the Public and Private network profiles do in Windows Defender Firewall and which one to choose.
- **Steps:**
  1. Understand that Windows assigns either a Public or Private firewall profile whenever it connects to a new Wi-Fi or Ethernet network.
  2. Recognize that the Public profile is the default for cafes, airports, and untrusted networks; it hides your PC from network discovery and blocks inbound connections for file and printer sharing.
  3. Recognize that the Private profile is meant for trusted home or office networks; it allows network discovery so your PC can see and share files, media, and printers with other local devices.
  4. Switch profiles anytime under Settings > Network & internet > Wi-Fi (or Ethernet) > Network profile type.
  5. If your Windows PC cannot see your home NAS or shared printer, switch its Wi-Fi profile from Public to Private to enable local discovery.
- **Verify:** Which Windows network profile blocks file and printer sharing by default? (Public)
- **Why it works:** The Public profile hides your PC from network discovery and blocks inbound connections for file and printer sharing by default, while the Private profile allows network discovery so your PC can see and share files, media, and printers with other local devices; switching from Public to Private enables local discovery such as seeing a home NAS or shared printer.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.5 Windows configuration and administration
- **Example:** If your Windows PC cannot see your home NAS or shared printer, switching its Wi-Fi profile from Public to Private enables local discovery.
- **Common mistakes:** Setting a hotel or coffee-shop Wi-Fi network to Private, which exposes local Windows sharing services to strangers on the same network.
- **Check yourself:** Which Windows network profile blocks file and printer sharing by default? (Public)
- **Sources:** Microsoft Support, "Make a Wi-Fi network public or private in Windows", https://support.microsoft.com/en-us/windows/experience/connectivity-networking/essential-network-settings-and-tasks-in-windows, 2026.
- **As of:** 2026-11
- **Source check:** checked in a browser on 2026-11-15: the old link was dead or out of date and was replaced with the current page
