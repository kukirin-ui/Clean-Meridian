# How to check for driver updates
- **Question:** How do I check for driver updates on Windows 10 or 11?
- **Also asked as:** how to update my Wi-Fi driver in Windows 10; check for driver updates Windows 11; update graphics driver manually
- **Answer:** Open Settings, go to Windows Update, and click Check for updates to install Microsoft-tested hardware drivers automatically. If needed, click Advanced options, then Optional updates, and expand Driver updates to install manufacturer drivers that are not pushed automatically. For NVIDIA, AMD, or Intel graphics cards or laptop chipsets, download the official installer directly from the hardware or laptop manufacturer's support page, then verify the installed driver date and version in Device Manager (`devmgmt.msc`) by right-clicking the device, selecting Properties, and opening the Driver tab.
- **Problem:** Hardware such as Wi-Fi, audio, or graphics is misbehaving and you want to check for updated Windows 10 or 11 drivers.
- **Steps:**
  1. Open Settings, select Windows Update, and click Check for updates to install Microsoft-tested hardware drivers automatically.
  2. Click Advanced options, then Optional updates, and expand Driver updates to install manufacturer drivers that are not pushed automatically.
  3. For graphics cards (NVIDIA, AMD, Intel) or laptop chipsets, download the official installer directly from the hardware or laptop manufacturer's support page.
  4. Verify the installed driver date and version in Device Manager (`devmgmt.msc`) by right-clicking the device, selecting Properties, and opening the Driver tab.
- **Verify:** Device Manager shows the updated driver version with no yellow warning triangle.
- **Why it works:** Windows Update distributes WHQL-certified drivers, while OEM support pages provide newer releases for GPUs and laptops.
- **How we know:** Not recorded in the card.
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Stop when:** Device Manager shows the updated driver version with no yellow warning triangle.
- **Common mistakes:** Using third-party "driver updater" utilities, which frequently install mismatched drivers or bundled adware.
- **Sources:** Microsoft Support, "Update drivers manually in Windows", https://support.microsoft.com/en-us/windows/update-drivers-manually-in-windows-ec62f46c-ff14-c91d-eead-d7126dc1f7b6, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
