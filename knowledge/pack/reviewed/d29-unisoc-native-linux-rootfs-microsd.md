# D29. Native Linux rootfs on Unisoc: avoid Android-encrypted userdata
- **Question:** How do I run a native Linux rootfs on an Unisoc phone without relying on Android-encrypted userdata?
- **Also asked as:** how to boot Linux from microSD on Unisoc phone; why can't my Linux init mount Android userdata rootfs; Unisoc native Linux rootfs metadata encryption error
- **Answer:** A plain Linux init cannot mount a rootfs placed in Android-encrypted userdata because the stock fstab uses metadata encryption and the Android key directory. Put the rootfs image or an ext4 root partition on microSD instead of relying on Android userdata decryption from a plain Linux init.
- **Problem:** A plain Linux init cannot mount a rootfs placed in Android-encrypted userdata. Symptoms: stock fstab includes metadata encryption and the Android key directory.
- **Symptoms:** Stock fstab includes metadata encryption and the Android key directory.
- **Steps:**
  1. Inspect the stock userdata fstab for `metadata_encryption` and `keydirectory=/metadata/vold/metadata_encryption`.
  2. Keep local backups of boot, vendor_boot and vbmeta before experimenting.
  3. Put the rootfs image or an ext4 root partition on microSD instead of relying on Android userdata decryption from a plain Linux init.
  4. Start with the stock kernel/vendor modules. This avoids one encryption obstacle; it is not a complete boot/display/Wi-Fi bring-up procedure.
- **Verify:** The custom init can mount the card's rootfs. Do not infer that this proves peripherals or native boot are functional.
- **Why it works:** The removable-card rootfs avoids the Android TEE/key stack required to unlock metadata-encrypted userdata.
- **How we know:** Not recorded in the card.
- **Open:** The card says no successful native boot from this layout was reported, so it is unverified. The card does not cover peripherals or native boot/display/Wi-Fi bring-up; it only avoids one encryption obstacle.
- **Proposed category:** 03-root-roms-recovery; Architect review required before promotion.
- **Proof:** The author of the thread called the advice useful; no successful native boot from this layout was reported.
- **Sources:**
  - https://xdaforums.com/posts/90780469/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90780469/
- **Branch:** 5.6 Termux and Android Linux
