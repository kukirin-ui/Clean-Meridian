# D29. Native Linux rootfs on Unisoc: avoid Android-encrypted userdata
- **Status: unverified, liked/thanked only**
- **Proposed category:** 03-root-roms-recovery; Architect review required before promotion.
- **Problem:** A plain Linux init cannot mount a rootfs placed in Android-encrypted userdata.
- **Symptoms:** Stock fstab includes metadata encryption and the Android key directory.
- **Steps:**
  1. Inspect the stock userdata fstab for `metadata_encryption` and `keydirectory=/metadata/vold/metadata_encryption`.
  2. Keep local backups of boot, vendor_boot and vbmeta before experimenting.
  3. Put the rootfs image or an ext4 root partition on microSD instead of relying on Android userdata decryption from a plain Linux init.
  4. Start with the stock kernel/vendor modules. This avoids one encryption obstacle; it is not a complete boot/display/Wi-Fi bring-up procedure.
- **Why it works:** The removable-card rootfs avoids the Android TEE/key stack required to unlock metadata-encrypted userdata.
- **Verify:** The custom init can mount the card's rootfs. Do not infer that this proves peripherals or native boot are functional.
- **Proof:** The author of the thread called the advice useful; no successful native boot from this layout was reported.
- **Sources:**
  - https://xdaforums.com/posts/90780469/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90780469/
- **Branch:** 5.6 Termux and Android Linux
