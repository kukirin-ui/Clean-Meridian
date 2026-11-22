# D21. Motorola: extract init_boot from an RSA download or a ranged remote ZIP
- **Question:** How do I extract init_boot from a Motorola RSA download or a ranged remote ZIP?
- **Also asked as:** extract init_boot from Motorola RSA download; Motorola init_boot.img ranged remote ZIP; remotezip init_boot.img Motorola firmware
- **Answer:** Use Motorola Software Fix/RSA so its device-matched firmware download completes, then copy init_boot.img from C:\ProgramData\RSA\Download\RomFiles\ (older installs: C:\ProgramData\LMSA\Download\RomFiles\) after checking the firmware build/region. For a direct HTTPS ZIP that supports range requests, run `pip install remotezip`, then `remotezip -l "<direct-zip-url>"`, `remotezip "<direct-zip-url>" init_boot.img`, and `sha256sum init_boot.img`. Keep the untouched stock image; a ZIP from a different carrier/build is not a replacement merely because extraction succeeds.
- **Problem:** Only an exact-build stock init_boot is needed, not an entire firmware transfer from a limited mirror. A requested Motorola build cannot safely be replaced with a nearby carrier variant.
- **Symptoms:** A requested Motorola build cannot safely be replaced with a nearby carrier variant.
- **Steps:**
  1. Prefer Motorola Software Fix/RSA: let its device-matched firmware download complete, but do not start rescue flashing.
  2. Look in `C:\ProgramData\RSA\Download\RomFiles\` (older installs: `C:\ProgramData\LMSA\Download\RomFiles\`) and check the firmware build/region before copying `init_boot.img`.
  3. Run `pip install remotezip`.
  4. Run `remotezip -l "<direct-zip-url>"`.
  5. Run `remotezip "<direct-zip-url>" init_boot.img`.
  6. Run `sha256sum init_boot.img`.
  7. Keep the untouched stock image. A ZIP from a different carrier/build is not a replacement merely because extraction succeeds.
- **Verify:** The extracted image belongs to the exact installed build, has a recorded hash, and is distinct from any patched copy.
- **Why it works:** RSA already has a local firmware cache; ranged ZIP access can fetch one member without fetching every image.
- **How we know:** An external Like only. The requested carrier build and third-party mirror range support were not verified in the report.
- **Open:** The card says the requested carrier build and third-party mirror range support were not verified in the report. The card notes status unverified, liked/thanked only, and architect review required before promotion.
- **Proposed category:** 03-root-roms-recovery; Architect review required before promotion.
- **Proof:** An external Like only. The requested carrier build and third-party mirror range support were not verified in the report.
- **Sources:**
  - https://xdaforums.com/posts/90801607/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90801607/
- **Branch:** 5.6 Termux and Android Linux
