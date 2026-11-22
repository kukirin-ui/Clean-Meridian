# D14. Tecno Pova 4 Pro: recover overwritten boot slots with mtkclient
- **Question:** How do I recover a Tecno Pova 4 Pro (LG8n) that bootloops after writing a recovery image over both boot slots using mtkclient?
- **Also asked as:** Tecno Pova 4 Pro LG8n bootloops after writing recovery image; mtkclient printgpt DA.bin access denied; recover overwritten boot slots Tecno Pova 4 Pro
- **Answer:** Writing a recovery image over both boot slots on the Tecno Pova 4 Pro (LG8n) prevents Android and recovery from starting, causing bootloops. Recover by using Linux/Ubuntu with mtkclient and a compatible DA: confirm access with `sudo python3 mtk.py printgpt --loader DA.bin`, back up calibration partitions with `sudo python3 mtk.py r nvram,nvdata,nvcfg,protect1,protect2 nvram.bin,nvdata.bin,nvcfg.bin,protect1.bin,protect2.bin --loader DA.bin`, then write the matching stock boot image with `sudo python3 mtk.py w boot_a,boot_b boot.img,boot.img --loader DA.bin` followed by `sudo python3 mtk.py reset --loader DA.bin`.
- **Problem:** Writing a recovery image over both boot slots prevents Android and recovery from starting; Pova 4 Pro LG8n bootloops; the reported Windows libusb backend could not complete access.
- **Symptoms:** Pova 4 Pro LG8n bootloops; the reported Windows libusb backend could not complete access.
- **Steps:**
  1. Obtain `boot.img` from the exact LG8n firmware build. Keep userdata intact; never choose Format All.
  2. Use Linux/Ubuntu with mtkclient and an authorized/compatible DA for this device. The generic loader may be rejected; do not substitute leaked auth files.
  3. Start in preloader mode (start the command, connect with no buttons pressed). Confirm access before writing: `sudo python3 mtk.py printgpt --loader DA.bin`
  4. Back up device-specific calibration partitions locally before writes: `sudo python3 mtk.py r nvram,nvdata,nvcfg,protect1,protect2 nvram.bin,nvdata.bin,nvcfg.bin,protect1.bin,protect2.bin --loader DA.bin`
  5. Write only the matching stock boot image to the damaged slots: `sudo python3 mtk.py w boot_a,boot_b boot.img,boot.img --loader DA.bin`
  6. Write only the matching stock boot image to the damaged slots: `sudo python3 mtk.py reset --loader DA.bin`
  7. If the loader cannot print the partition table, stop and use the manufacturer's service route. Do not force a write.
- **Verify:** The partition table is readable, both writes complete, and the phone boots stock again.
- **Why it works:** The recovery restores the kernel images while retaining the intact preloader and other partitions; Ubuntu avoids the Windows USB backend failure in this report.
- **How we know:** Confirmed-by-asker: the asker explicitly reported that installing Ubuntu made the recovery work; loader compatibility is device/firmware-specific, not guaranteed for other MediaTek devices.
- **Open:** The card says the generic loader may be rejected and that loader compatibility is device/firmware-specific, not guaranteed for other MediaTek devices, so the exact DA.bin and boot.img must match the LG8n firmware build.
- **Proof:** The asker explicitly reported that installing Ubuntu made the recovery work. Loader compatibility is device/firmware-specific, not guaranteed for other MediaTek devices.
- **Sources:**
  - https://xdaforums.com/posts/90781078/
  - https://xdaforums.com/posts/90780846/
  - https://github.com/bkerler/mtkclient
  - https://github.com/daynix/UsbDk/releases
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90781078/
  - https://xdaforums.com/posts/90780846/
- **Branch:** 5.6 Termux and Android Linux
