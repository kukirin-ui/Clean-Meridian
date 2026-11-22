# R11. Relocking the bootloader with LineageOS on a Pixel
- **Question:** How do I relock the bootloader with LineageOS on a Pixel while keeping a locked bootloader for Play Integrity / security?
- **Also asked as:** how to relock bootloader with LineageOS on Pixel; Pixel bootloader locked after LineageOS relock won't boot; custom avb key fastboot flashing lock
- **Answer:** Build LineageOS yourself with your own keys (keys.sh, WITH_AVB := true), extract the public key with `avbtool extract_public_key --key key.pem --output pkmd.bin`, flash it while unlocked with `fastboot flash avb_custom_key pkmd.bin`, flash your signed build, boot once, then run `fastboot flashing lock`. The Pixel 2+ bootloader accepts a user root of trust (avb_custom_key), so the bootloader locks while a yellow "custom OS" warning remains.
- **Problem:** Want a locked bootloader (Play Integrity / security) while on LineageOS; official LineageOS + relock = won't boot / unusable.
- **Symptoms:** official LineageOS + relock = won't boot / unusable.
- **Steps:**
  1. Build LineageOS yourself, signed with your own keys (keys.sh, WITH_AVB := true).
  2. `avbtool extract_public_key --key key.pem --output pkmd.bin`
  3. While unlocked: `fastboot flash avb_custom_key pkmd.bin`
  4. Flash your signed build, boot it once, then `fastboot flashing lock`.
  5. Verify: boots locked with yellow notice. Never relock official builds (LineageOS FAQ: unsupported, can brick).
- **Verify:** Boots locked with yellow notice. Never relock official builds (LineageOS FAQ: unsupported, can brick).
- **Why it works:** Pixel 2+ bootloaders accept a user root of trust (avb_custom_key); yellow "custom OS" warning remains.
- **How we know:** Fixed by: R (termuxSolutions X). Used: https://x.com/LatvianGopnik/status/2118016926169419924 (drafted, reply waiting on Alen).
- **Sources:** https://github.com/lineageos/android_external_avb/; https://lineageos.github.io/lineage_wiki/signing_builds.html; https://wiki.lineageos.org/faq; XDA guide t/4555419
- **Open:** The card says the yellow custom OS warning remains after relock, but does not say whether the warning blocks Play Integrity or only indicates custom OS. The card notes the reply on X was waiting on Alen, so the relock procedure was not independently re-verified there.
- **Branch:** 5.6 Termux and Android Linux
