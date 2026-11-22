# What a hosts file does
- **Question:** What is a hosts file and where is it located on Windows, Linux, macOS, and Android?
- **Also asked as:** where is the hosts file on Windows, Linux, macOS, Android; how does the hosts file override DNS; can I edit /system/etc/hosts on Android
- **Answer:** A hosts file is a plain text file that maps hostnames directly to IPv4 or IPv6 addresses. On Windows, Linux, and macOS the name resolution library checks it before sending any DNS query, so entries take effect immediately and bypass external resolvers for those names. On standard unrooted Android, `/system/etc/hosts` is on a read-only partition and cannot be edited by user apps.
- **Problem:** What a local hosts file is, where it lives on major operating systems, and how it overrides DNS lookups.
- **Steps:**
  1. Add `127.0.0.1 test.local` in `C:\Windows\System32\drivers\etc\hosts` to route local requests for `test.local` to the loopback address `127.0.0.1` instead of querying a DNS server.
  2. On standard unrooted Android, do not try to edit `/system/etc/hosts`; it sits on a read-only partition and cannot be edited by user apps.
- **Why it works:** The name resolution library checks the local hosts file before sending a DNS query over the network, so local entries take effect immediately without DNS caching delays and bypass external resolvers for those exact names.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.7 Computer networking
- **Example:** Adding `127.0.0.1 test.local` in `C:\Windows\System32\drivers\etc\hosts` routes local requests for `test.local` to the loopback address `127.0.0.1` instead of querying a DNS server.
- **Common mistakes:** Expecting a hosts file entry to support wildcard subdomains (`*.example.com`), which the standard format does not allow. Trying to edit `/system/etc/hosts` on unrooted Android.
- **Check yourself:** Can an unrooted Android phone edit its system hosts file directly? (No, the system partition is read-only)
- **Sources:** IETF RFC 952, "DoD Internet Host Table Specification", https://www.rfc-editor.org/rfc/rfc952, 1985; Linux man-pages, `hosts(5)`, https://man7.org/linux/man-pages/man5/hosts.5.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
