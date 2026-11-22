# R04. Two drivers for one pin: the second never loads
- **Question:** How do I fix a second driver failing to request the same GPIO number when the first driver's chip is absent but it kept the interrupt GPIO?
- **Also asked as:** second driver fails to request the same GPIO number; GPIO owner conflict between two drivers on one pin; driver probe fails after another driver keeps the interrupt GPIO
- **Answer:** A GPIO has one owner at a time, so the second driver fails to request the same GPIO number while the first driver still holds it. Fix it by releasing every GPIO the first driver requested in its error path, then check dmesg for the order: probe failed, GPIO freed, second driver probes.
- **Problem:** A driver whose chip is absent failed its probe but kept the interrupt GPIO, so the driver for the chip that is present cannot claim the pin.
- **Symptoms:** dmesg: the second driver fails to request the same GPIO number.
- **Steps:**
  1. In the first driver's error path, release every GPIO it requested.
  2. Check the order in dmesg: probe failed, GPIO freed, second driver probes.
- **Verify:** dmesg shows the second driver's probe succeeding and an input device registered.
- **Why it works:** A GPIO has one owner at a time.
- **How we know:** Tested: fixed for the Gree G3S (Synaptics and Novatek sharing GPIO 125); touch reported working on the device
- **Tested:** fixed for the Gree G3S (Synaptics and Novatek sharing GPIO 125); touch reported working on the device
- **Sources:** Gree G3S (G0335D) kernel job, November 2026
- **Branch:** 5.6 Termux and Android Linux
