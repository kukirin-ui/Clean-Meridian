# R03. Driver probe fails with "Failed to get gpio 0"
- **Problem:** The driver stopped reading the device tree at a property the board does not have, so the GPIO numbers stayed at 0. It then asked for GPIO 0.
- **Symptoms:** `Failed to get gpio 0` in dmesg; the chip is never contacted.
- **Steps:**
  1. Find the property the driver requires: read its device-tree parsing function for an early `return` on a missing property.
  2. Add the property to the board's device tree, or give the driver a safe default and let it continue.
  3. Make unset GPIOs "none" (-1), never 0.
- **Why it works:** 0 is a valid GPIO number, so "not set" must be a different value.
- **Verify:** dmesg shows the driver requesting the board's real GPIO numbers.
- **Tested:** fixed in the Synaptics driver for the Gree G3S; reported working on the device
- **Sources:** Gree G3S (G0335D) kernel job, November 2026
- **Branch:** 5.6 Termux and Android Linux
