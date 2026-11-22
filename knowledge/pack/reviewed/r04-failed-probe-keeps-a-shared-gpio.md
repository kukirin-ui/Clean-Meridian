# R04. Two drivers for one pin: the second never loads
- **Problem:** A driver whose chip is absent failed its probe but kept the interrupt GPIO. The driver for the chip that is present cannot claim the pin.
- **Symptoms:** dmesg: the second driver fails to request the same GPIO number.
- **Steps:**
  1. In the first driver's error path, release every GPIO it requested.
  2. Check the order in dmesg: probe failed, GPIO freed, second driver probes.
- **Why it works:** A GPIO has one owner at a time.
- **Verify:** dmesg shows the second driver's probe succeeding and an input device registered.
- **Tested:** fixed for the Gree G3S (Synaptics and Novatek sharing GPIO 125); touch reported working on the device
- **Sources:** Gree G3S (G0335D) kernel job, November 2026
- **Branch:** 5.6 Termux and Android Linux
