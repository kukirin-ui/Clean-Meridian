# R17. Banking apps fail on LineageOS (Play Integrity / unlocked bootloader)
- **Problem:** Banking or payment apps refuse to start on LineageOS even though the APK came from Play Store.
- **Symptoms:** App closes immediately; Play Integrity device verdict fails; X/Twitter app may also refuse.
- **Steps:**
  1. Know the cause: LineageOS leaves the bootloader unlocked, so Play Integrity's DEVICE verdict fails when the app demands hardware-backed locked-boot proof.
  2. On a supported Pixel: GrapheneOS can relock the bootloader with its own keys; many banking apps then work. Follow GrapheneOS usage guides for which apps still fail.
  3. Without Graphene: use the bank's web portal / PWA, or for X pin the web app to the home screen.
  4. Root + TrickyStore / spoofed keybox is fragile — Google revokes leaked keyboxes quickly. Treat it as temporary, not a recipe to depend on.
- **Why it works:** Play Integrity checks the verified-boot state. Relocking with a ROM that ships its own AVB keys restores a hardware-backed chain; the web app skips the check entirely.
- **Verify:** The banking app launches and completes login; or the web/PWA path works as a stable fallback.
- **Sources:** GrapheneOS usage guides; Android Play Integrity docs; LineageOS FAQ (unlocked bootloader).
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2117603585944911915 (reply to https://x.com/choehau_alen/status/2117463358157054066)
- **Branch:** 5.6 Termux and Android Linux
