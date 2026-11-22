# D03. Magisk root on Samsung: patch your own AP, don't use prebuilt root tars
- **Question:** How do I root my Samsung phone without using a prebuilt root tar or vbmeta tar made by someone else?
- **Also asked as:** how to root my Samsung without a prebuilt root tar; patch my own Samsung AP with Magisk; Odin flash Magisk patched AP Samsung error
- **Answer:** Do not flash a prebuilt root tar or vbmeta tar made by someone else; instead patch your own downloaded AP file with Magisk and flash it with Odin using BL, CP, and CSC. Use `adb pull /sdcard/Download/magisk_patched-xxxx.tar` instead of MTP, then flash with Odin and accept the factory reset.
- **Problem:** Someone is about to flash a "ROOT" tar or vbmeta tar made by somebody else.
- **Steps:**
  1. Unlock the bootloader: OEM unlocking, then in Download mode long-press Vol Up (this wipes the phone).
  2. Download the full firmware for your exact build and CSC. Copy `AP_*.tar.md5` to the phone.
  3. Magisk > Install > Patch firmware/image > select the AP file.
  4. `adb pull /sdcard/Download/magisk_patched-xxxx.tar` (not MTP, it corrupts large files).
  5. Flash with Odin: AP = the patched tar, plus BL, CP and **CSC** (not HOME_CSC on the first install). Accept the factory reset, then open Magisk and let it finish setup.
  6. Later firmware updates: patch the new AP again and use HOME_CSC. Never flash stock boot/init_boot/recovery/vbmeta back on their own.
- **Verify:** Magisk shows "Installed" with a version, and `su -c id` returns uid=0.
- **Why it works:** Patching your own AP with Magisk embeds the root payload into the stock AP image, so flashing it with Odin installs Magisk without replacing stock boot/init_boot/recovery/vbmeta with untrusted files; using CSC on the first install and HOME_CSC later keeps the correct system partitions, and `adb pull` avoids MTP corruption of the large patched tar.
- **How we know:** Fixed by: XDA bot (termuxSolutions); Used: https://xdaforums.com/t/how-to-use-this-files-for-rooting-g780f-ds-s20fe-4g.4807219/
- **Open:** The card says to use CSC on the first install and HOME_CSC on later updates, but does not say how to tell the two apart on the phone or what CSC vs HOME_CSC files are named. The card does not mention that flashing CSC can wipe data or that Odin may complain about missing BL/CP files.
- **Sources:** https://topjohnwu.github.io/Magisk/install.html (Samsung section and "NEVER flash patched image shared by others")
- **Fixed by:** XDA bot (termuxSolutions)
- **Used:** https://xdaforums.com/t/how-to-use-this-files-for-rooting-g780f-ds-s20fe-4g.4807219/
- **Branch:** 11.2 Transport, logistics, and maritime systems
