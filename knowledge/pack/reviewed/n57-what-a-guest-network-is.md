# What a guest network is
- **Question:** What is a guest network and how does it isolate visitor or smart-home devices from my main local network?
- **Also asked as:** What is a guest network?; guest network vs main network; how does guest network isolation work
- **Answer:** A guest network is a separate Wi-Fi SSID (network name) broadcast by your router that gives visitors and IoT devices internet access while blocking access to your primary LAN. Routers enforce this with VLAN tagging or firewall rules plus AP (client) isolation, which stops guest devices from reaching shared folders, printers, network drives, or the router's admin login page.
- **Problem:** What a Wi-Fi guest network is and how it isolates visitor or smart-home devices from your main local network.
- **Symptoms:** A visitor connects to `HomeWiFi-Guest` and can browse the web normally, but pinging your NAS at `192.168.1.50` or opening `http://192.168.1.1` is blocked by the router.
- **Steps:**
  1. Open your router's admin page and look for the guest network / guest access setting.
  2. Enable the guest network and give it its own SSID, separate from your main Wi-Fi.
  3. Set a different password for the guest network than the main Wi-Fi.
  4. Confirm that AP (client) isolation or a guest VLAN is enabled so guest devices cannot reach the primary LAN.
  5. Test by connecting a device to the guest SSID and trying to reach a shared printer or the router's admin login page; it should be blocked.
- **Verify:** Can a device on a properly configured guest network access a shared printer on your main LAN? (No)
- **Why it works:** A guest network is a separate Wi-Fi SSID broadcast by the router that provides internet access while blocking access to the primary LAN; routers enforce this using VLAN tagging or firewall rules combined with AP (client) isolation, which stops devices on the guest SSID from reaching shared folders, printers, network drives, or the router's admin login page.
- **How we know:** Not recorded in the card.
- **Open:** The card's source check notes the cited Wi-Fi Alliance page does not actually explain guest isolation, so the VLAN/firewall/AP-isolation mechanism is not verified by that source.
- **Kind:** reference
- **Branch:** 5.7 Computer networking
- **Example:** A visitor connects to `HomeWiFi-Guest` and can browse the web normally, but pinging your NAS at `192.168.1.50` or opening `http://192.168.1.1` is blocked by the router.
- **Common mistakes:** Using the exact same password for both the main Wi-Fi and the guest network, or leaving router admin access enabled on the guest VLAN.
- **Check yourself:** Can a device on a properly configured guest network access a shared printer on your main LAN? (No)
- **Sources:** Wi-Fi Alliance, "Wi-Fi Security", https://www.wi-fi.org/discover-wi-fi/security, 2026.
- **As of:** 2026-11
- **Source check:** checked in a browser on 2026-11-15: the source is a general Wi-Fi security page and does not explain guest isolation
