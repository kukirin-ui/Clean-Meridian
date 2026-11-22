# D23. Temporary Samsung root: reboot before testing a strict banking app
- **Status: unverified, liked/thanked only**
- **Proposed category:** 03-root-roms-recovery; Architect review required before promotion.
- **Problem:** A strict app may detect an in-memory temporary-root session.
- **Symptoms:** The bootloader remains locked but runtime root or hooks can still be visible.
- **Steps:**
  1. Do not write verified or calibration partitions just to preserve temporary root.
  2. Perform a real reboot to drop the ephemeral root session and its runtime modules.
  3. Open the sensitive app before rerunning the exploit. If it still refuses, investigate that app's other checks; a locked bootloader alone is not a guarantee.
- **Why it works:** A true reboot clears an ephemeral root session; it does not guarantee removal of files left in app data.
- **Verify:** The manager no longer reports active root, then test the specific app. Do not promise a particular integrity verdict or Knox behaviour.
- **Proof:** Liked/thanked only; the report contains no controlled banking-app success after reboot.
- **Sources:**
  - https://xdaforums.com/posts/90801588/
  - https://xdaforums.com/posts/90780587/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90801588/
  - https://xdaforums.com/posts/90780587/
- **Branch:** 5.6 Termux and Android Linux
