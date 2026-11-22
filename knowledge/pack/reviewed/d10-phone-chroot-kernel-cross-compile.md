# D10. Cross-compile an older Android kernel inside a phone chroot
- **Question:** How do I cross-compile an older Android kernel inside a phone chroot?
- **Also asked as:** cross-compile Android kernel on phone chroot; build old Android kernel with arm64 cross compiler in Termux; why can't I use x86 prebuilt compilers to build Android kernel on ARM phone
- **Answer:** Use the distro's ARM-native cross compiler inside the phone chroot: `gcc-arm-linux-gnueabi` for 32-bit ARM or `gcc-aarch64-linux-gnu` for arm64, not an x86 executable. Keep the kernel's required `ARCH` and `CROSS_COMPILE` settings, e.g. `export ARCH=arm64`, `export CROSS_COMPILE=aarch64-linux-gnu-`, `export CROSS_COMPILE_ARM32=arm-linux-gnueabihf-`, then run `make`.
- **Problem:** An ARM phone is the available host for building an older Android kernel, and desktop x86 prebuilt compilers cannot run natively on the phone.
- **Symptoms:** Desktop x86 prebuilt compilers cannot run natively on the phone.
- **Steps:**
  1. Start from an already working root chroot with the kernel source and its device defconfig. This card does not provision the chroot.
  2. Use the distro's ARM-native cross compiler: `gcc-arm-linux-gnueabi` for 32-bit ARM or `gcc-aarch64-linux-gnu` for arm64, not an x86 executable.
  3. Keep the kernel's required `ARCH` and `CROSS_COMPILE` settings; the asker's arm64/compat build used: `export ARCH=arm64`, `export CROSS_COMPILE=aarch64-linux-gnu-`, `export CROSS_COMPILE_ARM32=arm-linux-gnueabihf-`, `make`.
  4. Keep parallelism near the core count and monitor heat. Building a kernel is not proof it will boot; keep matching device-tree data when packaging it.
- **Verify:** The kernel build reaches its Image/zImage ready message without fatal errors. Device boot testing remains a separate requirement.
- **Why it works:** The chroot runs a compatible toolchain locally; compiling on a phone does not require a desktop host.
- **How we know:** Confirmed-by-asker: the asker reported successful Pixel/Pixel XL cross-compilation on a Moto G30 and supplied logs.
- **Open:** The card says building a kernel is not proof it will boot, and that device boot testing remains a separate requirement. The card notes the linked video was a different legacy kernel example, not a device boot test.
- **Proof:** The asker reported successful Pixel/Pixel XL cross-compilation on a Moto G30 and supplied logs; the linked video was a different legacy kernel example, not a device boot test.
- **Sources:**
  - https://xdaforums.com/posts/90800291/
  - https://xdaforums.com/posts/90800175/
  - https://xdaforums.com/posts/90799848/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90800291/
  - https://xdaforums.com/posts/90800175/
  - https://xdaforums.com/posts/90799848/
- **Branch:** 5.6 Termux and Android Linux
