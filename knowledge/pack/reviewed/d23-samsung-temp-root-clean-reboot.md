# D23. Temporary Samsung root: reboot before testing a strict banking app
- **Question:** How do I reboot before testing a strict banking app after temporary Samsung root?
- **Also asked as:** Samsung temporary root reboot before banking app; strict app detects in-memory temporary root session; Samsung root session still visible after exploit
- **Answer:** A strict app may detect an in-memory temporary-root session even with a locked bootloader, so perform a real reboot to drop the ephemeral root session and its runtime modules before opening the sensitive app. Do not write verified or calibration partitions just to preserve temporary root, and do not promise a particular integrity verdict or Knox behaviour.
- **Problem:** A strict app may detect an in-memory temporary-root session.
- **Symptoms:** The bootloader remains locked but runtime root or hooks can still be visible.
- **Steps:**
  1. Do not write verified or calibration partitions just to preserve temporary root.
  2. Perform a real reboot to drop the ephemeral root session and its runtime modules.
  3. Open the sensitive app before rerunning the exploit. If it still refuses, investigate that app's other checks; a locked bootloader alone is not a guarantee.
- **Verify:** The manager no longer reports active root, then test the specific app. Do not promise a particular integrity verdict or Knox behaviour.
- **Why it works:** A true reboot clears an ephemeral root session; it does not guarantee removal of files left in app data.
- **How we know:** Not recorded in the card.
- **Open:** The card says a locked bootloader alone is not a guarantee and that a true reboot does not guarantee removal of files left in app data. The card records no controlled banking-app success after reboot, only likes/thanks.
- **Proposed category:** 03-root-roms-recovery; Architect review required before promotion.
- **Proof:** Liked/thanked only; the report contains no controlled banking-app success after reboot.
- **Sources:**
  - https://xdaforums.com/posts/90801588/
  - https://xdaforums.com/posts/90780587/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90801588/
  - https://xdaforums.com/posts/90780587/
- **Branch:** 5.6 Termux and Android Linux
