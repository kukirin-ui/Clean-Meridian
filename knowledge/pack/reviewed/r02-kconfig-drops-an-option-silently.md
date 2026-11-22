# R02. A driver set in the defconfig is missing from the built kernel
- **Problem:** If the source tree has no code for a config option, Kconfig drops the option without an error. The kernel builds, and the hardware has no driver.
- **Symptoms:** Touch (or another part) is dead; the option is `=y` in the defconfig but absent from `out/.config`.
- **Steps:**
  1. After `make ..._defconfig` compare: `grep CONFIG_TOUCHSCREEN out/.config` against the defconfig.
  2. For each missing option, find where the stock kernel got the driver and add that source to the tree.
  3. Confirm the driver is linked: `nm out/vmlinux | grep DRIVER_probe`.
- **Why it works:** Kconfig only knows options that some Kconfig file in the tree declares.
- **Verify:** The option is in `out/.config` and the probe function is in `vmlinux`.
- **Tested:** found on the Gree G3S kernel: the Novatek touch driver was missing from the base tree; touch works on the device with the driver added
- **Sources:** Gree G3S (G0335D) kernel job, November 2026
- **Branch:** 5.6 Termux and Android Linux
