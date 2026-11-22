# D24. Phone chroot kernel builds: cache compiler work between rebuilds
- **Question:** How do I speed up repeated kernel builds on a phone using ccache in a Termux chroot?
- **Also asked as:** how to speed up phone kernel rebuilds; ccache arm-linux-gnueabi-gcc Termux chroot; make clean incremental build warm phone half hour
- **Answer:** Repeated old-kernel builds on a phone recompile too much; avoid `make clean` between ordinary incremental edits unless the toolchain/build requires it, and inside the existing Debian-style chroot install ccache and wrap the already-working compiler with `apt install ccache` then `make ARCH=arm CROSS_COMPILE=arm-linux-gnueabi- CC="ccache arm-linux-gnueabi-gcc" -j8`, keeping the architecture, compiler prefix and job count appropriate to your source/device. Heat can obscure comparison, so keep the phone off the charger during the test.
- **Problem:** Repeated old-kernel builds on a phone recompile too much; a complete build takes around half an hour and warms the phone.
- **Symptoms:** A complete build takes around half an hour and warms the phone.
- **Steps:**
  1. Avoid `make clean` between ordinary incremental edits unless the toolchain/build requires it.
  2. Inside the existing Debian-style chroot install ccache and wrap the already-working compiler: `apt install ccache` then `make ARCH=arm CROSS_COMPILE=arm-linux-gnueabi- CC="ccache arm-linux-gnueabi-gcc" -j8`; keep the architecture, compiler prefix and job count appropriate to your source/device rather than copying them blindly.
  3. In another session monitor frequency under load: `watch -n2 'cat /sys/devices/system/cpu/cpu*/cpufreq/scaling_cur_freq'`.
  4. Compare repeat-build times under comparable temperature; keep the phone off the charger during the test.
- **Verify:** Repeat the same build and compare wall time/cache activity; no measured ccache speedup was supplied.
- **Why it works:** Incremental make and cached compiler outputs can avoid repeated compilation; heat can obscure the comparison.
- **How we know:** The asker thanked the tip and said they would test ccache later; their separate successful legacy-kernel build is not a ccache result.
- **Open:** No measured ccache speedup was supplied; the card only says the asker thanked the tip and would test ccache later, and their separate successful legacy-kernel build is not a ccache result.
- **Proposed category:** 07-build-ci; Architect review required before promotion.
- **Proof:** The asker thanked the tip and said they would test ccache later. Their separate successful legacy-kernel build is not a ccache result.
- **Sources:**
  - https://xdaforums.com/posts/90800321/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90800321/
- **Branch:** 5.6 Termux and Android Linux
