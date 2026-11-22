# What ping and traceroute show
- **Question:** What do ping and traceroute show, and how do I read their output?
- **Also asked as:** tracert; what does traceroute show; ping vs traceroute output
- **Answer:** `ping` sends ICMP Echo Request packets to a target IP or hostname and measures whether replies return and the round-trip time (RTT) in milliseconds (ms), proving basic reachability and latency. `traceroute` (or `tracert` on Windows) sends packets with incrementing TTL (time-to-live) hop limits starting at 1; each router along the path decrements TTL to zero and returns an ICMP Time Exceeded message, revealing every router hop and latency step to the destination. A single `* * *` timeout row in `traceroute` usually means that router deprioritizes ICMP replies rather than a broken link.
- **Problem:** What the `ping` and `traceroute` network diagnostic commands measure and how to read their output.
- **Steps:**
  1. Run `ping -c 3 1.1.1.1` to see `time=14.2 ms` with `0% packet loss`.
  2. Run `traceroute 1.1.1.1` to list hops from `192.168.1.1` to `1.1.1.1`.
  3. Interpret a single `* * *` timeout row in `traceroute` as that router deprioritizing ICMP replies rather than a broken link.
- **Verify:** Which command lists every intermediate router hop between your device and a destination? (`traceroute` or `tracert`)
- **Why it works:** `ping` measures reachability and RTT in ms via ICMP Echo Request replies; `traceroute` uses incrementing TTL starting at 1, with each router returning an ICMP Time Exceeded message when TTL reaches zero, revealing every hop and latency step; a `* * *` row means the router deprioritizes ICMP replies rather than a broken link.
- **How we know:** Not recorded in the card.
- **Open:** The card's traceroute part has no source yet (per its own Source check line), so the traceroute explanation is not backed by a cited source.
- **Kind:** reference
- **Branch:** 5.7 Computer networking
- **Example:** `ping -c 3 1.1.1.1` shows `time=14.2 ms` with `0% packet loss`, while `traceroute 1.1.1.1` lists 8 hops from `192.168.1.1` to `1.1.1.1`.
- **Common mistakes:** Assuming `* * *` on an intermediate router hop means packet loss when later hops respond with normal latency.
- **Check yourself:** Which command lists every intermediate router hop between your device and a destination? (`traceroute` or `tracert`)
- **Sources:** IETF RFC 792, "Internet Control Message Protocol", https://www.rfc-editor.org/rfc/rfc792, 1981; Linux man-pages, `ping(8)`, https://man7.org/linux/man-pages/man8/ping.8.html, 2026.
- **As of:** 2026-11
- **Source check:** checked in a browser on 2026-11-15: the sources cover ping; the traceroute part has no source yet
