# D36. Docomo d-02H: restore the M2-802L base instead of an 801L image
- **Status: unverified, liked/thanked only**
- **Proposed category:** 03-root-roms-recovery; Architect review required before promotion.
- **Problem:** A converted d-02H has the wrong display layout after an M2-801L system.
- **Symptoms:** The required 802L base firmware is missing from old download links.
- **Steps:**
  1. Back up and confirm an unlocked bootloader and the documented d-02H-to-802L conversion path.
  2. Obtain and verify the exact `M2-802L_V100R001C209B003CUSTC209D002` package. The asker later reported the linked mirror had no mirrors; no current download availability is promised.
  3. Extract UPDATE.APP with Huawei Update Extractor using its M2-802L profile, then follow the linked conversion guide. The posted base restore commands were:
     ```sh
     fastboot flash boot BOOT.img
     fastboot flash cust CUST.img
     fastboot flash system SYSTEM.img
     fastboot flash recovery RECOVERY.img
     fastboot reboot
     ```
  4. Stop if a verified package cannot be obtained. B207 local-update packages and other model/region images are not interchangeable; this card does not validate a Marshmallow download.
- **Why it works:** The documented conversion needs the 802L base rather than an 801L system with the wrong device configuration.
- **Verify:** The proper base boots with the expected resolution before attempting any further update.
- **Proof:** Thanked only; the later missing-mirror report prevented a confirmed flash.
- **Sources:**
  - https://xdaforums.com/posts/90778056/
  - https://xdaforums.com/t/convert-docomo-dtab-d-02h-into-global-version-802l.4061713/
  - https://xdaforums.com/t/guide-m2-8-0-extract-and-flash-device-partitions-from-official-huawei-roms.3541909/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90778056/
- **Branch:** 5.6 Termux and Android Linux
