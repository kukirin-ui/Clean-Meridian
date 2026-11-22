# D22. Dell Latitude E5470: make a clean Windows installer see the drive
- **Status: unverified, liked/thanked only**
- **Proposed category:** 04-windows-pc-repair; Architect review required before promotion.
- **Problem:** The clean Windows installer does not see the E5470 internal drive.
- **Symptoms:** BIOS SATA Operation is RAID On without the Intel F6 storage driver loaded.
- **Steps:**
  1. Back up the internal drive; the following path is a clean installation, not a migration of an existing Windows installation.
  2. Create official Windows USB media with GPT/UEFI boot.
  3. In F2 BIOS setup choose UEFI and SATA Operation = AHCI. Do not change an existing Windows installation's storage mode casually: it may stop booting.
  4. Alternatively keep RAID On and load the matching Intel Rapid Storage F6 driver from Dell during Setup.
  5. Boot the UEFI USB from F12 and check that the intended drive appears before any partition deletion. Install drivers from Dell after setup. Check OS support before using this older machine online.
- **Why it works:** AHCI is supported by normal install media; RAID mode can require its matching storage driver.
- **Verify:** Setup lists the expected disk and the new OS boots in the chosen storage mode.
- **Proof:** The answer received an external Like; no installation result from the asker is present.
- **Sources:**
  - https://xdaforums.com/posts/90801595/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90801595/
- **Branch:** 5.5 Windows configuration and administration
