# R25. Capture packets on Android without root (Termux + PCAPdroid)
- **Problem:** You want `tcpdump` analysis in Termux but live capture needs CAP_NET_RAW / root.
- **Symptoms:** `tcpdump` fails to open the interface without root.
- **Steps:**
  1. `pkg upgrade && pkg install tcpdump` (fix `pkg` not a typo like `pp`).
  2. Capture with **PCAPdroid** (VPN-based, no root) and export a `.pcap`.
  3. In Termux: `tcpdump -nr capture.pcap port 53` (or your filter). Reading a file needs no root.
- **Why it works:** Live capture needs raw sockets; offline analysis of a PCAPdroid export does not.
- **Verify:** `tcpdump -nr` prints packets from the export.
- **Sources:** tcpdump man page; PCAPdroid docs.
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2116949467832402241
- **Branch:** 5.6 Termux and Android Linux
