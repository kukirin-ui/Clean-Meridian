# What multi-factor authentication (MFA) is
- **Question:** What is multi-factor authentication (MFA) and why do authenticator apps and passkeys beat SMS codes?
- **Also asked as:** What is multi-factor authentication (MFA)?; Why are authenticator apps and passkeys better than SMS codes?; What does MFA stand for and how does it work?
- **Answer:** Multi-factor authentication (MFA) requires at least two independent proofs of identity from different categories before granting access: something you know (a password or PIN), something you have (a hardware security key, passkey device, or authenticator app), or something you are (a fingerprint or face scan). Even if an attacker steals your password in a data breach, they cannot sign in without your second factor. Phishing-resistant FIDO2/WebAuthn passkeys and hardware keys bind authentication to the exact domain name, blocking fake login pages, whereas SMS codes can be intercepted via SIM swapping.
- **Problem:** What multi-factor authentication (MFA) is and why authenticator apps and passkeys beat SMS codes.
- **Steps:**
  1. Read the MFA definition: at least two independent proofs of identity from different categories before granting access.
  2. Identify the three categories: something you know (password or PIN), something you have (hardware security key, passkey device, or authenticator app), or something you are (fingerprint or face scan).
  3. Understand that even if an attacker steals your password in a data breach, they cannot sign in without your second factor.
  4. Recognize that phishing-resistant FIDO2/WebAuthn passkeys and hardware keys bind authentication to the exact domain name, blocking fake login pages, whereas SMS codes can be intercepted via SIM swapping.
  5. Note the example: signing into GitHub requires your password (something you know) plus a 6-digit TOTP code from an authenticator app on your phone (something you have).
  6. Avoid the common mistake of entering a second password and thinking it counts as two-factor authentication, since two secrets from the same "know" category are still single-factor.
- **Why it works:** MFA requires at least two independent proofs of identity from different categories, so a stolen password alone is not enough. FIDO2/WebAuthn passkeys and hardware keys bind authentication to the exact domain name, blocking fake login pages, whereas SMS codes can be intercepted via SIM swapping.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.8 Telecommunications
- **Example:** Signing into GitHub requires your password (something you know) plus a 6-digit TOTP code from an authenticator app on your phone (something you have).
- **Common mistakes:** Entering a second password and thinking it counts as two-factor authentication (two secrets from the same "know" category are still single-factor).
- **Check yourself:** Why are FIDO2 passkeys stronger against phishing than SMS verification codes? (They cryptographically bind to the legitimate website domain and cannot be tricked by fake lookalike URLs)
- **Sources:** NIST SP 800-63B-4, "Digital Identity Guidelines: Authentication and Lifecycle Management", https://csrc.nist.gov/pubs/sp/800/63/b/4/final, 2025.
- **As of:** 2026-11
- **Source check:** checked in a browser on 2026-11-15: the old link was dead or out of date and was replaced with the current page
