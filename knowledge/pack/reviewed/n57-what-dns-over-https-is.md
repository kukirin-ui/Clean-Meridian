# What DNS over HTTPS is
- **Question:** What is DNS over HTTPS (DoH) and how does it protect domain name lookups from eavesdropping and tampering?
- **Also asked as:** What is DNS over HTTPS and how does it protect lookups?; DoH vs DNS over TLS difference; Which port does DNS over HTTPS use?
- **Answer:** DNS over HTTPS (DoH) wraps standard DNS queries and answers inside encrypted HTTPS (TLS) connections on TCP port 443, so local network observers and ISPs cannot read or alter which domains you visit. Android's built-in Private DNS uses DNS over TLS (DoT) on port 853 by default, while browsers like Chrome and Firefox support DoH directly; note that the chosen DoH provider (such as Cloudflare or Google) still sees your queries.
- **Problem:** Standard DNS sends domain queries and answers as unencrypted UDP or TCP packets on port 53, allowing anyone on the local Wi-Fi or ISP path to read or alter which domains you visit.
- **Steps:**
  1. Enabling DoH in Firefox with `https://cloudflare-dns.com/dns-query` sends lookups over encrypted TCP port 443 instead of plaintext port 53.
- **Verify:** Which TCP port does DNS over HTTPS use? (443)
- **Why it works:** DoH wraps DNS queries inside encrypted HTTPS (TLS) connections on TCP port 443, blending them with normal web traffic, which prevents local network observers and ISPs from seeing or spoofing DNS records.
- **How we know:** Not recorded in the card.
- **Open:** The card does not say whether DoH hides destination IP addresses after DNS resolution beyond the common-mistake note that it does not. The card does not state which DoH provider to use or how to enable DoH on a specific device.
- **Kind:** reference
- **Branch:** 5.7 Computer networking
- **Example:** Enabling DoH in Firefox with `https://cloudflare-dns.com/dns-query` sends lookups over encrypted TCP port 443 instead of plaintext port 53.
- **Common mistakes:** Confusing DoH (port 443) with DNS over TLS (port 853), or assuming DoH hides your destination IP addresses after DNS resolves them.
- **Check yourself:** Which TCP port does DNS over HTTPS use? (443)
- **Sources:** IETF RFC 8484, "DNS Queries over HTTPS (DoH)", https://www.rfc-editor.org/rfc/rfc8484, 2018.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
