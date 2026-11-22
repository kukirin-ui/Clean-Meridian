# What HTTPS and TLS certificates do
- **Question:** What do HTTPS and TLS certificates guarantee when you visit a website?
- **Also asked as:** what do HTTPS and TLS certificates guarantee; what does an X.509 certificate prove; does HTTPS prevent scams on websites
- **Answer:** HTTPS wraps HTTP traffic inside TLS and provides three guarantees: encryption (eavesdroppers cannot read passwords or pages), integrity (routers cannot silently inject ads or malware), and server authentication via an X.509 digital certificate. During the TLS handshake, the server proves it controls the private key matching a certificate signed by a trusted CA for that exact domain name. HTTPS protects the connection between you and the server, but it does not guarantee the website itself is honest or free of scams.
- **Problem:** What HTTPS and TLS digital certificates guarantee when you visit a website.
- **Steps:**
  1. When you visit `https://github.com`, your browser checks that the certificate is unexpired, covers `github.com`, and chains up to a trusted root CA before sending your session cookie.
- **Why it works:** HTTPS wraps HTTP traffic inside TLS, and the server proves it controls the private key matching a certificate signed by a trusted CA for that exact domain name during the TLS handshake.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.8 Telecommunications
- **Example:** When you visit `https://github.com`, your browser checks that the certificate is unexpired, covers `github.com`, and chains up to a trusted root CA before sending your session cookie.
- **Common mistakes:** Clicking through browser certificate warnings on public Wi-Fi, which allows an active man-in-the-middle attacker to intercept encrypted traffic.
- **Check yourself:** Does HTTPS prevent a malicious website owner from scamming you once you submit your credit card to their server? (No, HTTPS only secures the channel to that domain)
- **Sources:** IETF RFC 8446, "The Transport Layer Security (TLS) Protocol Version 1.3", https://www.rfc-editor.org/rfc/rfc8446, 2018.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
