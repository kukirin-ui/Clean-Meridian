# What a firewall and least privilege are
- **Question:** What a firewall and least privilege are?
- **Also asked as:** what does a firewall do; what is least privilege; how does least privilege limit damage
- **Answer:** A firewall inspects incoming and outgoing network packets and allows or blocks them based on rules matching IP addresses, ports, and protocols; host firewalls such as Windows Defender Firewall or Linux `ufw` protect individual devices even on untrusted local networks. The principle of least privilege states that every user, app, and network port should receive only the minimum permissions required to perform its job—and nothing more. Combining both ensures that if one service is compromised, attackers cannot laterally reach unrelated ports or system administrator accounts.
- **Problem:** What a network firewall does and how the principle of least privilege limits security damage.
- **Steps:**
  1. Read the explanation: a firewall inspects incoming and outgoing network packets and allows or blocks them based on rules matching IP addresses, ports, and protocols.
  2. Note that host firewalls such as Windows Defender Firewall or Linux `ufw` protect individual devices even on untrusted local networks.
  3. Apply the principle of least privilege: every user, app, and network port should receive only the minimum permissions required to perform its job—and nothing more.
  4. Combine both so that if one service is compromised, attackers cannot laterally reach unrelated ports or system administrator accounts.
  5. Check yourself: the default firewall posture blocks any traffic that is not explicitly permitted (Default deny).
- **Verify:** Check yourself: What default firewall posture blocks any traffic that is not explicitly permitted? (Default deny)
- **Why it works:** A firewall inspects packets and allows or blocks them based on rules matching IP addresses, ports, and protocols, while least privilege gives every user, app, and network port only the minimum permissions required to perform its job—and nothing more; combining both ensures that if one service is compromised, attackers cannot laterally reach unrelated ports or system administrator accounts.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.8 Telecommunications
- **Example:** A web server firewall allows incoming TCP ports `80` and `443` from anywhere, allows port `22` (SSH) only from the admin's VPN IP, and drops all other inbound traffic by default.
- **Common mistakes:** Opening all ports (`0.0.0.0/0`) or running everyday applications as `root` or Administrator to avoid configuring specific permissions.
- **Check yourself:** What default firewall posture blocks any traffic that is not explicitly permitted? (Default deny)
- **Sources:** NIST SP 800-41 Rev. 1, "Guidelines on Firewalls and Firewall Policy", https://csrc.nist.gov/pubs/sp/800/41/r1/final, 2009.
- **As of:** 2026-11
- **Source check:** checked in a browser on 2026-11-15: the source covers firewalls only; least privilege has no source yet
