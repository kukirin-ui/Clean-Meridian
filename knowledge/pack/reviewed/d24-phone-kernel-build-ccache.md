# D24. Phone chroot kernel builds: cache compiler work between rebuilds
- **Status: unverified, liked/thanked only**
- **Proposed category:** 07-build-ci; Architect review required before promotion.
- **Problem:** Repeated old-kernel builds on a phone recompile too much.
- **Symptoms:** A complete build takes around half an hour and warms the phone.
- **Steps:**
  1. Avoid `make clean` between ordinary incremental edits unless the toolchain/build requires it.
  2. Inside the existing Debian-style chroot install ccache and wrap the already-working compiler:
     ```sh
     apt install ccache
     make ARCH=arm CROSS_COMPILE=arm-linux-gnueabi- CC="ccache arm-linux-gnueabi-gcc" -j8
     ```
     Keep the architecture, compiler prefix and job count appropriate to your source/device rather than copying them blindly.
  3. In another session monitor frequency under load:
     ```sh
     watch -n2 'cat /sys/devices/system/cpu/cpu*/cpufreq/scaling_cur_freq'
     ```
  4. Compare repeat-build times under comparable temperature; keep the phone off the charger during the test.
- **Why it works:** Incremental make and cached compiler outputs can avoid repeated compilation; heat can obscure the comparison.
- **Verify:** Repeat the same build and compare wall time/cache activity; no measured ccache speedup was supplied.
- **Proof:** The asker thanked the tip and said they would test ccache later. Their separate successful legacy-kernel build is not a ccache result.
- **Sources:**
  - https://xdaforums.com/posts/90800321/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90800321/
- **Branch:** 5.6 Termux and Android Linux
