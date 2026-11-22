# R11. Relocking the bootloader with LineageOS on a Pixel
- Problem: want a locked bootloader (Play Integrity / security) while on LineageOS.
- Symptoms: official LineageOS + relock = won't boot / unusable.
- Steps: 1) build LineageOS yourself, signed with your own keys (keys.sh, WITH_AVB := true). 2) `avbtool extract_public_key --key key.pem --output pkmd.bin` 3) while unlocked: `fastboot flash avb_custom_key pkmd.bin` 4) flash your signed build, boot it once, then `fastboot flashing lock`.
- Why it works: Pixel 2+ bootloaders accept a user root of trust (avb_custom_key); yellow "custom OS" warning remains.
- Verify: boots locked with yellow notice. Never relock official builds (LineageOS FAQ: unsupported, can brick).
- Sources: https://github.com/lineageos/android_external_avb/ ; https://lineageos.github.io/lineage_wiki/signing_builds.html ; https://wiki.lineageos.org/faq ; XDA guide t/4555419
- Fixed by: R (termuxSolutions X). Used: https://x.com/LatvianGopnik/status/2118016926169419924 (drafted, reply waiting on Alen)
- **Branch:** 5.6 Termux and Android Linux
