# How to check if a port is open
- **Kind:** method
- **Branch:** 5.7 Computer networking
- **Problem:** You want to test whether a TCP network port is open and accepting connections on your own device or local server.
- **Steps:**
  1. Only scan devices and networks you own or have explicit permission to test.
  2. In Termux on Android, install netcat or nmap: `pkg install netcat-openbsd` or `pkg install nmap`.
  3. Test a specific TCP port with netcat: `nc -zv -w 3 192.168.1.50 8022` (replace with your target IP and port; `-w 3` sets a 3-second timeout).
  4. Alternatively, run `nmap -p 8022 192.168.1.50` to see whether the port state is `open`, `closed`, or `filtered`.
  5. To verify what is listening locally on a Linux or Termux host, run `ss -tulnp` (from `pkg install iproute2`).
- **Why it works:** `nc -z` attempts a TCP three-way handshake without sending application data, confirming whether a firewall allows traffic and a service is listening.
- **Stop when:** The output reports `succeeded!` or `open` (reachable), `Connection refused` or `closed` (no service listening), or `timed out` / `filtered` (blocked by firewall).
- **Common mistakes:** Testing your public IP from inside the same home network when your router does not support NAT hairpinning (loopback), which gives a false closed result.
- **Sources:** Nmap Project, "Port Scanning Basics", https://nmap.org/book/man-port-scanning-basics.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
- **Area:** reference
