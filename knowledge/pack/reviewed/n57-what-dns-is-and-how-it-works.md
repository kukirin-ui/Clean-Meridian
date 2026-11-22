# What DNS is and how it works
- **Question:** What is DNS and how does a domain name like example.com become an IP address?
- **Also asked as:** how does DNS resolve a domain name to an IP address; what is a DNS record type that returns an IPv4 address; how does the DNS lookup process work
- **Answer:** DNS (Domain Name System) translates human-readable domain names into numerical IP addresses. When an app looks up a domain, it queries a recursive DNS resolver; if the answer is not cached, the resolver queries a root name server, which points to the top-level domain (.com) server, which points to the domain's authoritative name server. The authoritative server returns an A record (IPv4 address) or AAAA record (IPv6 address), which the resolver caches for the record's TTL (time to live) in seconds.
- **Problem:** What DNS (Domain Name System) is and how a domain name like example.com becomes an IP address.
- **Steps:**
  1. DNS translates human-readable domain names into numerical IP addresses.
  2. When an app looks up a domain, it queries a recursive DNS resolver.
  3. If the answer is not in cache, the resolver queries a root name server.
  4. The root name server points to the top-level domain (.com) server.
  5. The top-level domain (.com) server points to the domain's authoritative name server.
  6. The authoritative server returns an A record (IPv4 address) or AAAA record (IPv6 address).
  7. The resolver caches the record for the record's TTL (time to live) in seconds.
  8. DNS also stores MX records for email routing and TXT records for verification.
- **Verify:** Which DNS record type returns an IPv4 address? (A record)
- **Why it works:** DNS translates human-readable domain names into numerical IP addresses; the resolver follows root → .com → authoritative servers and receives an A record (IPv4) or AAAA record (IPv6), cached for the record's TTL in seconds.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.7 Computer networking
- **Example:** Looking up example.com queries the resolver, which follows root → `.com` → authoritative servers and receives `93.184.216.34` with a TTL of 3600 seconds.
- **Common mistakes:** Confusing DNS with the local hosts file, or forgetting that a cached DNS record with a long TTL can delay seeing a server move.
- **Check yourself:** Which DNS record type returns an IPv4 address? (A record)
- **Sources:** IETF RFC 1034, "Domain Names - Concepts and Facilities", https://www.rfc-editor.org/rfc/rfc1034, 1987; IETF RFC 1035, "Domain Names - Implementation and Specification", https://www.rfc-editor.org/rfc/rfc1035, 1987.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
