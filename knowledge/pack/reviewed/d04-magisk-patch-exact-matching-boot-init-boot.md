# D04. Magisk on fastboot phones (Moto, Pixel, OnePlus): patch boot/init_boot from the exact matching firmware
- **Question:** How do I patch boot/init_boot with Magisk on a fastboot phone (Moto, Pixel, OnePlus) using the exact matching firmware so it does not bootloop or fail to flash?
- **Also asked as:** Magisk bootloop on Moto/Pixel/OnePlus; fastboot flash init_boot no such file; patch init_boot from exact firmware build
- **Answer:** A patched boot/init_boot from a different build bootloops or fails to flash with "no such file", so patch the boot.img or init_boot.img from the exact firmware build running on the phone, then flash it from the bootloader with `fastboot flash init_boot magisk_patched-*.img` (or `boot` on older devices). Keep the untouched stock image (`sha256sum init_boot.img`) so you can restore it.
- **Problem:** A patched image from another build bootloops, or a flash fails with "no such file".
- **Symptoms:** a patched image from another build bootloops, or a flash fails with "no such file".
- **Steps:**
  1. Get boot.img or init_boot.img from the exact firmware build running on the phone. Magisk can also take the full OTA/factory zip or a direct URL.
  2. Magisk > Install > Patch firmware/image, then `adb pull /sdcard/Download/magisk_patched-*.img`
  3. From the bootloader (`fastboot reboot bootloader`, not fastbootd), run fastboot from the folder that has the image (or give the full path): `fastboot flash init_boot magisk_patched-*.img` (or `boot` on older devices).
  4. Keep the untouched stock image (`sha256sum init_boot.img`) so you have a way back.
- **Verify:** the phone boots, and the Magisk app shows "Installed".
- **Why it works:** Patching the exact-build boot/init_boot avoids bootloop and flash failures caused by mismatched images; flashing from the bootloader (not fastbootd) with the correct partition name (`init_boot` or `boot`) applies the patched image, and keeping the stock image lets you restore it.
- **How we know:** Fixed by XDA bot (termuxSolutions); used https://xdaforums.com/posts/90804783/ and https://xdaforums.com/t/request-stock-init_boot-img-moto-g-2026-xt2613-2-cricket-w1wns36-18-111-7-2-2.4807207/; XDA import evidence thanked only, apparent success not explicitly verified.
- **Sources:** https://topjohnwu.github.io/Magisk/install.html; https://xdaforums.com/posts/90804783/; https://xdaforums.com/t/request-stock-init_boot-img-moto-g-2026-xt2613-2-cricket-w1wns36-18-111-7-2-2.4807207/; https://xdaforums.com/posts/90782823/; https://xdaforums.com/posts/90782814/; https://xdaforums.com/posts/90782353/; https://xdaforums.com/posts/90782015/
- **Open:** The card says the phone boots and the Magisk app shows "Installed" as verification, but does not record a measured result for this specific phone; check `fastboot getvar is-userspace` reports `no` before deciding a partition is missing, and use the active slot for the exact-build patched init_boot.
- **Fixed by:** XDA bot (termuxSolutions)
- **Used:** https://xdaforums.com/posts/90804783/ , https://xdaforums.com/t/request-stock-init_boot-img-moto-g-2026-xt2613-2-cricket-w1wns36-18-111-7-2-2.4807207/
- **Branch:** 5.6 Termux and Android Linux

## XDA import evidence (2026-11-05)
- **Proof:** thanked only; apparent success was not explicitly verified. The final Edge 60 advice used the exact-build init_boot in the real bootloader and KernelSU; the asker responded with emphatic thanks. Earlier boot-versus-init_boot guesses are not validated by this result.
- **Sources:** https://xdaforums.com/posts/90782823/ ; https://xdaforums.com/posts/90782814/ ; https://xdaforums.com/posts/90782353/ ; https://xdaforums.com/posts/90782015/
- **Used:** https://xdaforums.com/posts/90782823/ ; https://xdaforums.com/posts/90782814/ ; https://xdaforums.com/posts/90782353/ ; https://xdaforums.com/posts/90782015/
- **Fixed by:** termuxSolutions (XDA); existing source-review attribution above is retained.
- **Motorola scope note:** `fastboot getvar is-userspace` must report `no` before deciding a partition is missing. The thread first saw size zero in fastbootd. Restore stock `boot` if it was incorrectly modified; use the active slot for the exact-build patched `init_boot`. Do not infer that all size-zero reports mean this phone uses `boot`.
