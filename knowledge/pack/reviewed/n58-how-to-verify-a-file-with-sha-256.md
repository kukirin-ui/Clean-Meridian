# How to verify a file with SHA-256
- **Question:** How do I verify a file with SHA-256?
- **Also asked as:** verify ISO checksum; check file integrity SHA-256; Get-FileHash filename.iso mismatch
- **Answer:** Compute the file's SHA-256 hash with `sha256sum filename.iso` on Linux or Termux, `Get-FileHash .\filename.iso -Algorithm SHA256` on Windows PowerShell, or `shasum -a 256 filename.iso` on macOS Terminal, then compare the full 64-character output against the official hash published on the project's HTTPS download page; uppercase and lowercase letters are equivalent.
- **Problem:** You downloaded an operating system ISO or software installer and want to verify its SHA-256 checksum to confirm it was not corrupted or tampered with.
- **Steps:**
  1. Copy the official 64-character hexadecimal SHA-256 hash published on the project's HTTPS download page.
  2. On Linux or Termux, compute the downloaded file's hash: `sha256sum filename.iso`.
  3. On Windows PowerShell, run: `Get-FileHash .\filename.iso -Algorithm SHA256`.
  4. On macOS Terminal, run: `shasum -a 256 filename.iso`.
  5. Compare the entire 64-character output against the official hash (uppercase and lowercase letters are equivalent).
- **Verify:** Both 64-character strings match identically; delete the file immediately if they differ.
- **Why it works:** SHA-256 is a cryptographic hash function where changing even a single bit in a gigabyte file produces a completely different 256-bit digest.
- **How we know:** Not recorded in the card.
- **Kind:** method
- **Branch:** 5.8 Telecommunications
- **Stop when:** Both 64-character strings match identically; delete the file immediately if they differ.
- **Common mistakes:** Checking only the first four characters instead of comparing the full string, or downloading the checksum from an untrusted mirror rather than the official HTTPS site.
- **Sources:** NIST FIPS 180-4, "Secure Hash Standard (SHS)", https://csrc.nist.gov/pubs/fips/180-4/upd1/final, 2015.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
