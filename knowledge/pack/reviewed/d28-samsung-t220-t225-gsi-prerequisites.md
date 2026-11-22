# D28. Galaxy Tab A7 Lite: use a model-matched Samsung GSI path
- **Question:** How do I install a GSI on a Samsung Galaxy Tab A7 Lite (SM-T220/SM-T225) using the model-matched Samsung GSI path?
- **Also asked as:** Samsung Galaxy Tab A7 Lite GSI install model-specific path; SM-T220 SM-T225 firmware unlock GSI; Samsung GSI prerequisites Tab A7 Lite Odin vbmeta
- **Answer:** A Galaxy Tab A7 Lite (SM-T220 or SM-T225) needs the Samsung-specific GSI prerequisites, not a generic fastboot procedure: identify the exact model and installed firmware, back up data and keep the matching stock Odin firmware, follow a guide matched to that model/build to unlock (which wipes data), boot once online to confirm OEM unlocking remains available, and use the architecture/slot image required by the exact guide with its data-format step. The posted outline requires a verification-disabled vbmeta through Odin and a firmware-matched fastbootd recovery before a system GSI can be flashed; stop until those model-specific images and instructions are verified and do not copy a generic fastboot vbmeta procedure or delete logical partitions just because a broad outline mentions it.
- **Problem:** A Tab A7 Lite owner needs the Samsung-specific path to install a GSI; SM-T220 and SM-T225, firmware and unlock state have not been specified.
- **Symptoms:** SM-T220 and SM-T225, firmware and unlock state have not been specified.
- **Steps:**
  1. Identify SM-T220 versus SM-T225 and the installed firmware. Back up data and keep the matching stock Odin firmware.
  2. Follow a guide explicitly matched to that model/build to unlock; the unlock wipes data. Boot once online and confirm OEM unlocking remains available.
  3. The posted outline requires a verification-disabled vbmeta through Odin and a firmware-matched fastbootd recovery before a system GSI can be flashed.
  4. Stop until those model-specific images and instructions are verified. Do not copy a generic fastboot vbmeta procedure or delete logical partitions just because a broad outline mentions it.
  5. Use the architecture/slot image required by the exact guide, and its data-format step. This card is a prerequisites checklist, not a complete flashing guide.
- **Verify:** Model, unlock state, matching recovery and image type are known before any write; successful GSI boot still requires testing.
- **Why it works:** The Samsung Odin/recovery prerequisites differ from a generic fastboot GSI device.
- **How we know:** Not recorded in the card.
- **Open:** The card does not record which vbmeta flag or Odin option disables verification, nor which architecture/slot image applies to SM-T220 vs SM-T225. The card does not record the exact fastbootd recovery filename or the data-format step contents, so those must be confirmed against the matched guide before flashing.
- **Proposed category:** 03-root-roms-recovery; Architect review required before promotion.
- **Proof:** The asker liked the outline but did not report a flash. The model/build were not established, so unsafe write commands are deliberately not generalized.
- **Sources:**
  - https://xdaforums.com/posts/90781817/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90781817/
- **Branch:** 5.6 Termux and Android Linux
