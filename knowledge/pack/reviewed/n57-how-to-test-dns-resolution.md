# How to test DNS resolution
- **Question:** How do I test DNS resolution for a domain in Termux on Android?
- **Also asked as:** nslookup example.com; dig example.com +short; how to check if a domain resolves
- **Answer:** Install DNS utilities in Termux with `pkg install dnsutils`, then run `nslookup example.com` (or `dig example.com +short`) to query your default resolver and read the `Server:` and `Address:` lines for the answering server and IP. To rule out local DNS failure, query the same domain directly against a public resolver with `nslookup example.com 1.1.1.1` (or `nslookup example.com 1.1.1.1` on Windows in Command Prompt).
- **Problem:** You want to test whether a domain name resolves to an IP address and compare answers across different DNS resolvers.
- **Steps:**
  1. In Termux on Android, install DNS utilities if missing: `pkg install dnsutils`.
  2. Query your default resolver: `nslookup example.com` (or `dig example.com +short`).
  3. Read the `Server:` line to see which resolver answered and the `Address:` line for the returned IP.
  4. Test the same domain directly against a public resolver to rule out local DNS failure: `nslookup example.com 1.1.1.1`.
  5. On Windows, run `nslookup example.com 1.1.1.1` in Command Prompt.
- **Verify:** You see the resolved IP address or confirm `NXDOMAIN` / `SERVFAIL` across resolvers.
- **Why it works:** `nslookup` and `dig` send direct DNS queries and display the answering server and record data, isolating name resolution from browser or HTTP issues.
- **How we know:** Not recorded in the card.
- **Kind:** method
- **Branch:** 5.7 Computer networking
- **Stop when:** You see the resolved IP address or confirm `NXDOMAIN` / `SERVFAIL` across resolvers.
- **Common mistakes:** Using `ping` alone to test DNS, which does not show which DNS server answered or whether the answer came from local cache.
- **Sources:** ISC BIND 9 Documentation, `nslookup(1)`, https://bind9.readthedocs.io/en/latest/manpages.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
