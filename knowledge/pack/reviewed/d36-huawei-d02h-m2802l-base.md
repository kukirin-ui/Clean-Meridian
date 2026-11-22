# D36. Docomo d-02H: restore the M2-802L base instead of an 801L image
- **Question:** How do I restore the M2-802L base instead of an 801L image on a Docomo d-02H?
- **Also asked as:** restore M2-802L base instead of 801L image; docomo d-02H wrong display layout after M2-801L system; M2-802L_V100R001C209B003CUSTC209D002 missing from download links
- **Answer:** A converted d-02H showing the wrong display layout needs the M2-802L base firmware, not an M2-801L system image. Obtain and verify the exact `M2-802L_V100R001C209B003CUSTC209D002` package, extract UPDATE.APP with Huawei Update Extractor using its M2-802L profile, then flash boot, cust, system and recovery with `fastboot flash boot BOOT.img`, `fastboot flash cust CUST.img`, `fastboot flash system SYSTEM.img`, `fastboot flash recovery RECOVERY.img`, and `fastboot reboot`. Stop if a verified package cannot be obtained, since B207 local-update packages and other model/region images are not interchangeable.
- **Problem:** A converted d-02H has the wrong display layout after an M2-801L system, and the required 802L base firmware is missing from old download links.
- **Symptoms:** The required 802L base firmware is missing from old download links.
- **Steps:**
  1. Back up and confirm an unlocked bootloader and the documented d-02H-to-802L conversion path.
  2. Obtain and verify the exact `M2-802L_V100R001C209B003CUSTC209D002` package. The asker later reported the linked mirror had no mirrors; no current download availability is promised.
  3. Extract UPDATE.APP with Huawei Update Extractor using its M2-802L profile, then follow the linked conversion guide.
  4. Run `fastboot flash boot BOOT.img`.
  5. Run `fastboot flash cust CUST.img`.
  6. Run `fastboot flash system SYSTEM.img`.
  7. Run `fastboot flash recovery RECOVERY.img`.
  8. Run `fastboot reboot`.
  9. Stop if a verified package cannot be obtained. B207 local-update packages and other model/region images are not interchangeable; this card does not validate a Marshmallow download.
- **Verify:** The proper base boots with the expected resolution before attempting any further update.
- **Why it works:** The documented conversion needs the 802L base rather than an 801L system with the wrong device configuration.
- **How we know:** Thanked only; the later missing-mirror report prevented a confirmed flash.
- **Open:** The card says the linked mirror had no mirrors and that no current download availability is promised, so the package may not be obtainable. The card does not validate a Marshmallow download.
- **Proposed category:** 03-root-roms-recovery; Architect review required before promotion.
- **Proof:** Thanked only; the later missing-mirror report prevented a confirmed flash.
- **Sources:**
  - https://xdaforums.com/posts/90778056/
  - https://xdaforums.com/t/convert-docomo-dtab-d-02h-into-global-version-802l.4061713/
  - https://xdaforums.com/t/guide-m2-8-0-extract-and-flash-device-partitions-from-official-huawei-roms.3541909/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90778056/
- **Branch:** 5.6 Termux and Android Linux
