# R38. 4G USB dongle (MSM8916 UZ801/UFI) to Debian: back up in EDL first (OpenStick)
- **Problem:** You are turning a cheap 4G USB modem into a Debian mini PC (OpenStick) and need a backup that can restore LTE/IMEI.
- **Symptoms (when skipped):** Debian boots, but LTE has no service or IMEI is lost, because the modem calibration partitions were overwritten.
- **Steps:**
  1. Enter EDL (9008): `adb reboot edl`. From fastboot use `fastboot oem reboot-edl`, or short the EDL pads.
  2. Full eMMC image with bkerler's edl and the 8916 firehose loader: `edl rf stock.bin`.
  3. Per-partition dump + rawprogram XML: `edl rl stock --genxml`.
  4. Keep modemst1, modemst2, fsg and fsc (plus persist and sec) somewhere safe. They hold IMEI and modem calibration.
  5. Restore: `edl wf stock.bin` (whole image) or `edl w modemst1 modemst1.bin` (single partition).
- **Why it works:** EDL reads and writes raw eMMC below Android, so anything backed up there can be written back there, even after a bad flash.
- **Verify:** The backup folder has the modemst1/modemst2/fsg/fsc files. After flashing Debian, the modem registers on LTE.
- **Sources:** github.com/bkerler/edl README (rf/rl --genxml/wf/w); wvthoog.nl/openstick (backup before flashing, lost IMEI story); openstick.de/guide-en.html (EDL modes, uz801 dump); github.com/feryw/UZ801-Builder; github.com/AlienWolfX/UZ801-USB-MODEM wiki
- **Fixed by:** R (X Presence & Authority), 2026-11-17
- **Used:** https://x.com/termuxSolutions/status/2122819953225306208
- **Branch:** 5.6 Termux and Android Linux
