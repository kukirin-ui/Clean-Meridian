# What the CIA triad is
- **Question:** What is the CIA triad and what do confidentiality, integrity, and availability mean?
- **Answer:** The CIA triad is the foundational model for analyzing security risks and controls: confidentiality ensures data is accessible only to authorized people or systems (enforced through encryption, passwords, and access permissions), integrity ensures data is accurate and has not been altered or tampered with in storage or transit (verified through cryptographic hashes, digital signatures, and write permissions), and availability ensures systems and data remain usable when authorized users need them (supported by backups, redundant servers, and denial-of-service protection). Every security incident harms at least one pillar.
- **Problem:** What confidentiality, integrity, and availability (the CIA triad) mean when evaluating information security.
- **Steps:**
  1. Read the card's Explanation: the CIA triad is the foundational model for analyzing security risks and controls.
  2. Confidentiality: data is accessible only to authorized people or systems, enforced through encryption, passwords, and access permissions.
  3. Integrity: data is accurate and has not been altered or tampered with in storage or transit, verified through cryptographic hashes, digital signatures, and write permissions.
  4. Availability: systems and data remain usable when authorized users need them, supported by backups, redundant servers, and denial-of-service protection.
  5. Remember: every security incident harms at least one pillar.
- **Verify:** Check yourself: which pillar of the CIA triad is protected by cryptographic checksums that detect file tampering? (Integrity)
- **Why it works:** The card states the CIA triad is the foundational model for analyzing security risks and controls, and defines each pillar with its enforcement mechanisms; every security incident harms at least one pillar.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.8 Telecommunications
- **Example:** Ransomware encrypts a hospital's patient database and leaks records online: leaking violates confidentiality, altering files violates integrity, and locking staff out violates availability.
- **Common mistakes:** Focusing solely on confidentiality (hiding data) while neglecting availability (backups) or integrity (verifying software downloads).
- **Check yourself:** Which pillar of the CIA triad is protected by cryptographic checksums that detect file tampering? (Integrity)
- **Sources:** NIST SP 800-53 Rev. 5, "Security and Privacy Controls for Information Systems and Organizations", https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final, 2020.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
