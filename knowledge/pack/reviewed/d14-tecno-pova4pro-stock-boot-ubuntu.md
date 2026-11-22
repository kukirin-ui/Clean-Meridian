# D14. Tecno Pova 4 Pro: recover overwritten boot slots with mtkclient
- **Status: confirmed-by-asker**
- **Problem:** Writing a recovery image over both boot slots prevents Android and recovery from starting.
- **Symptoms:** Pova 4 Pro LG8n bootloops; the reported Windows libusb backend could not complete access.
- **Steps:**
  1. Obtain `boot.img` from the exact LG8n firmware build. Keep userdata intact; never choose Format All.
  2. Use Linux/Ubuntu with mtkclient and an authorized/compatible DA for this device. The generic loader may be rejected; do not substitute leaked auth files.
  3. Start in preloader mode (start the command, connect with no buttons pressed). Confirm access before writing:
     ```sh
     sudo python3 mtk.py printgpt --loader DA.bin
     ```
  4. Back up device-specific calibration partitions locally before writes:
     ```sh
     sudo python3 mtk.py r nvram,nvdata,nvcfg,protect1,protect2 nvram.bin,nvdata.bin,nvcfg.bin,protect1.bin,protect2.bin --loader DA.bin
     ```
     These dumps are sensitive and must not be posted or reused on another device.
  5. Write only the matching stock boot image to the damaged slots:
     ```sh
     sudo python3 mtk.py w boot_a,boot_b boot.img,boot.img --loader DA.bin
     sudo python3 mtk.py reset --loader DA.bin
     ```
  6. If the loader cannot print the partition table, stop and use the manufacturer's service route. Do not force a write.
- **Why it works:** The recovery restores the kernel images while retaining the intact preloader and other partitions; Ubuntu avoids the Windows USB backend failure in this report.
- **Verify:** The partition table is readable, both writes complete, and the phone boots stock again.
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
