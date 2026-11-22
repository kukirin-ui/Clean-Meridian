# R25. Capture packets on Android without root (Termux + PCAPdroid)
- **Question:** How do I capture packets on Android without root using Termux and tcpdump?
- **Also asked as:** tcpdump fails to open interface without root; capture packets on Android without root; PCAPdroid export pcap analysis in Termux
- **Answer:** Live capture with tcpdump needs CAP_NET_RAW/root, so use PCAPdroid (VPN-based, no root) to capture and export a .pcap, then read it in Termux with `tcpdump -nr capture.pcap port 53` (or your filter); reading a file needs no root.
- **Problem:** You want tcpdump analysis in Termux but live capture needs CAP_NET_RAW / root.
- **Steps:**
  1. `pkg upgrade && pkg install tcpdump` (fix `pkg` not a typo like `pp`).
  2. Capture with **PCAPdroid** (VPN-based, no root) and export a `.pcap`.
  3. In Termux: `tcpdump -nr capture.pcap port 53` (or your filter). Reading a file needs no root.
- **Verify:** `tcpdump -nr` prints packets from the export.
- **Why it works:** Live capture needs raw sockets; offline analysis of a PCAPdroid export does not.
- **How we know:** Proven; Fixed by termuxSolutions (X Presence); Used: https://x.com/termuxSolutions/status/2116949467832402241
- **Sources:** tcpdump man page; PCAPdroid docs.
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2116949467832402241
- **Branch:** 5.6 Termux and Android Linux
