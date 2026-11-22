# How to set a static IP in Windows
- **Question:** How to set a static IP in Windows?
- **Also asked as:** how to set a static IP in Windows 10; set static IP address Windows 11; assign fixed IP to network adapter Windows
- **Answer:** Prefer a DHCP reservation in your router's admin page using the PC's MAC address; if you must configure it on Windows, first check your router's DHCP pool range so you pick an address outside that pool. Open Settings, go to Network & internet, and select your active Wi-Fi or Ethernet connection. Click Edit next to IP assignment, select Manual, and turn on IPv4. Enter the unused IP address (for example `192.168.1.220`), Subnet mask (`255.255.255.0` or prefix length `24`), Gateway (`192.168.1.1`), and Preferred DNS (`1.1.1.1` or `192.168.1.1`), then click Save.
- **Problem:** You want a Windows 10 or 11 PC to keep the same local IPv4 address for port forwarding, file sharing, or local servers.
- **Steps:**
  1. Prefer setting a DHCP reservation in your router's admin page using the PC's MAC address; if you must configure it on Windows, first check your router's DHCP pool range so you pick an address outside that pool.
  2. Open Settings, go to Network & internet, and select your active Wi-Fi or Ethernet connection.
  3. Click Edit next to IP assignment, select Manual, and turn on IPv4.
  4. Enter the unused IP address (for example `192.168.1.220`), Subnet mask (`255.255.255.0` or prefix length `24`), Gateway (`192.168.1.1`), and Preferred DNS (`1.1.1.1` or `192.168.1.1`), then click Save.
- **Verify:** `ipconfig` shows your chosen IPv4 address and websites load normally.
- **Why it works:** Manual IPv4 settings bypass DHCP leases and bind the adapter to a fixed address on your subnet.
- **How we know:** Not recorded in the card.
- **Open:** The card does not record which router DHCP pool range to check, so the user must consult the router admin page manually.
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Stop when:** `ipconfig` shows your chosen IPv4 address and websites load normally.
- **Common mistakes:** Picking an IP inside the router's active DHCP range, which causes an IP address conflict when another device joins.
- **Sources:** Microsoft Support, "Change TCP/IP settings", https://support.microsoft.com/en-us/windows/experience/connectivity-networking/essential-network-settings-and-tasks-in-windows, 2026.
- **As of:** 2026-11
- **Source check:** checked in a browser on 2026-11-15: the old link was dead or out of date and was replaced with the current page
