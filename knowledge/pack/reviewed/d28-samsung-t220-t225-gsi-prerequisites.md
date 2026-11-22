# D28. Galaxy Tab A7 Lite: use a model-matched Samsung GSI path
- **Status: unverified, liked/thanked only**
- **Proposed category:** 03-root-roms-recovery; Architect review required before promotion.
- **Problem:** A Tab A7 Lite owner needs the Samsung-specific path to install a GSI.
- **Symptoms:** SM-T220 and SM-T225, firmware and unlock state have not been specified.
- **Steps:**
  1. Identify SM-T220 versus SM-T225 and the installed firmware. Back up data and keep the matching stock Odin firmware.
  2. Follow a guide explicitly matched to that model/build to unlock; the unlock wipes data. Boot once online and confirm OEM unlocking remains available.
  3. The posted outline requires a verification-disabled vbmeta through Odin and a firmware-matched fastbootd recovery before a system GSI can be flashed.
  4. Stop until those model-specific images and instructions are verified. Do not copy a generic fastboot vbmeta procedure or delete logical partitions just because a broad outline mentions it.
  5. Use the architecture/slot image required by the exact guide, and its data-format step. This card is a prerequisites checklist, not a complete flashing guide.
- **Why it works:** The Samsung Odin/recovery prerequisites differ from a generic fastboot GSI device.
- **Verify:** Model, unlock state, matching recovery and image type are known before any write; successful GSI boot still requires testing.
- **Proof:** The asker liked the outline but did not report a flash. The model/build were not established, so unsafe write commands are deliberately not generalized.
- **Sources:**
  - https://xdaforums.com/posts/90781817/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90781817/
- **Branch:** 5.6 Termux and Android Linux
