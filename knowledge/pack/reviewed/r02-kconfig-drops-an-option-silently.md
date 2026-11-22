# R02. A driver set in the defconfig is missing from the built kernel
- **Question:** How do I fix a driver that is set in the defconfig but missing from the built kernel (e.g. touch is dead and CONFIG_TOUCHSCREEN is =y in the defconfig but absent from out/.config)?
- **Also asked as:** driver missing from built kernel; config option dropped silently; touch dead after defconfig build
- **Answer:** Kconfig only knows options that some Kconfig file in the tree declares, so if the source tree has no code for a config option, the option is dropped without an error and the kernel builds without the driver. After `make ..._defconfig`, compare `grep CONFIG_TOUCHSCREEN out/.config` against the defconfig; for each missing option, find where the stock kernel got the driver and add that source to the tree, then confirm with `nm out/vmlinux | grep DRIVER_probe`.
- **Problem:** If the source tree has no code for a config option, Kconfig drops the option without an error. The kernel builds, and the hardware has no driver.
- **Symptoms:** Touch (or another part) is dead; the option is `=y` in the defconfig but absent from `out/.config`.
- **Steps:**
  1. After `make ..._defconfig` compare: `grep CONFIG_TOUCHSCREEN out/.config` against the defconfig.
  2. For each missing option, find where the stock kernel got the driver and add that source to the tree.
  3. Confirm the driver is linked: `nm out/vmlinux | grep DRIVER_probe`.
  4. Verify: the option is in `out/.config` and the probe function is in `vmlinux`.
- **Verify:** The option is in `out/.config` and the probe function is in `vmlinux`.
- **Why it works:** Kconfig only knows options that some Kconfig file in the tree declares.
- **How we know:** Tested: found on the Gree G3S kernel: the Novatek touch driver was missing from the base tree; touch works on the device with the driver added
- **Tested:** found on the Gree G3S kernel: the Novatek touch driver was missing from the base tree; touch works on the device with the driver added
- **Sources:** Gree G3S (G0335D) kernel job, November 2026
- **Branch:** 5.6 Termux and Android Linux
