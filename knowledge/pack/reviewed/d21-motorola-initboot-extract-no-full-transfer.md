# D21. Motorola: extract init_boot from an RSA download or a ranged remote ZIP
- **Status: unverified, liked/thanked only**
- **Proposed category:** 03-root-roms-recovery; Architect review required before promotion.
- **Problem:** Only an exact-build stock init_boot is needed, not an entire firmware transfer from a limited mirror.
- **Symptoms:** A requested Motorola build cannot safely be replaced with a nearby carrier variant.
- **Steps:**
  1. Prefer Motorola Software Fix/RSA: let its device-matched firmware download complete, but do not start rescue flashing.
  2. Look in `C:\ProgramData\RSA\Download\RomFiles\` (older installs: `C:\ProgramData\LMSA\Download\RomFiles\`) and check the firmware build/region before copying `init_boot.img`.
  3. Alternatively, for a direct HTTPS ZIP that supports range requests:
     ```sh
     pip install remotezip
     remotezip -l "<direct-zip-url>"
     remotezip "<direct-zip-url>" init_boot.img
     sha256sum init_boot.img
     ```
  4. Keep the untouched stock image. A ZIP from a different carrier/build is not a replacement merely because extraction succeeds.
- **Why it works:** RSA already has a local firmware cache; ranged ZIP access can fetch one member without fetching every image.
- **Verify:** The extracted image belongs to the exact installed build, has a recorded hash, and is distinct from any patched copy.
- **Proof:** An external Like only. The requested carrier build and third-party mirror range support were not verified in the report.
- **Sources:**
  - https://xdaforums.com/posts/90801607/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90801607/
- **Branch:** 5.6 Termux and Android Linux
