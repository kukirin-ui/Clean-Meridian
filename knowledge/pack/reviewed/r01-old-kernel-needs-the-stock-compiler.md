# R01. A 3.18 kernel does not build with a modern compiler
- **Problem:** Kernel 3.18 sources use assembler syntax that clang's built-in assembler rejects, and code that newer GCC versions refuse.
- **Symptoms:** The build stops in the first assembly files with errors about unknown directives; many new warnings treated as errors.
- **Steps:**
  1. Read the compiler the stock kernel was built with: `strings boot.img | grep -m1 "Linux version"`.
  2. Use that one. For Android 7 era Qualcomm kernels it is GCC 4.9 (`aarch64-linux-android-4.9`).
  3. Build with `make O=out ARCH=arm64 CROSS_COMPILE=aarch64-linux-android-`.
- **Why it works:** A kernel is written against the compiler of its time.
- **Verify:** The build reaches `Image.gz`, and `strings out/vmlinux | grep "Linux version"` shows GCC 4.9.
- **Tested:** kernel built this way in the workspace and booted on the Gree G3S by its owner (boot, backlight, display and touch reported working)
- **Sources:** Gree G3S (G0335D) kernel job, November 2026
- **Branch:** 11.1 Vocational, operational, and everyday practical knowledge
