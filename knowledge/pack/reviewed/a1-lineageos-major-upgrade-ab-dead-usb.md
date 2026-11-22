# A1. LineageOS major upgrade on an A/B phone with a dead USB port (e.g. Pixel 2 walleye 18.1 -> 22.2)
- **Question:** How do I do a LineageOS major upgrade on an A/B phone with a dead USB port (e.g. Pixel 2 walleye 18.1 -> 22.2)?
- **Also asked as:** LineageOS 18.1 to 22.2 upgrade with broken USB port; adb over USB not working after major LOS upgrade; wireless adb sideload update_engine_client payload.bin offset
- **Answer:** Use wireless debugging instead of USB: enable Rooted debugging and Wireless debugging in Developer options, connect with `adb connect <IP:PORT shown on the Wireless debugging screen>`, run `adb root`, then back up and push the OTA zip to `/data/ota_package/update.zip`. Flash it with `update_engine_client --update --follow --payload=file:///data/ota_package/update.zip --offset=<off> --size=<size> --headers="$(cat payload_properties.txt)"`, using the payload.bin offset and size from the zip's local header (30 bytes + name length at +26) and payload_properties.txt. Note backuptool_ab.sh checks `ro.lineage.version=22.*` on the running system and skips backup and restore across major versions, so this is without GApps only.
- **Problem:** the phone needs a major LOS upgrade, but USB is broken, so there is no sideload; the Updater app refuses a jump to a different version, and adb over USB doesn't work.
- **Symptoms:** the Updater app refuses a jump to a different version, and adb over USB doesn't work.
- **Steps:**
  1. Developer options: turn on Rooted debugging and Wireless debugging (LOS 18.1 has no "ADB over network" toggle). Then run `adb connect <IP:PORT shown on the Wireless debugging screen>` and `adb root`, and reconnect if the port changes.
  2. Back up over wireless adb first.
  3. `adb push lineage-22.2-*.zip /data/ota_package/update.zip`
  4. Use the zip's payload.bin offset and size (local header 30 bytes + name length at +26) and payload_properties.txt.
  5. `update_engine_client --update --follow --payload=file:///data/ota_package/update.zip --offset=<off> --size=<size> --headers="$(cat payload_properties.txt)"`
  6. Without GApps only. backuptool_ab.sh checks `ro.lineage.version=22.*` on the running system and skips both backup and restore across major versions.
- **Verify:** the update finishes and the phone boots into the other slot. Logs are in `/data/misc/update_engine_log/update_engine.YYYYMMDD-HHMMSS`.
- **Why it works:** Wireless debugging bypasses the broken USB port for adb, and update_engine_client applies the payload directly from the pushed zip using the payload properties headers.
- **How we know:** Architect source-verified review; XDA import evidence: thanked/liked only, no completed upgrade; asker thanked the procedure and confirmed no GApps were installed.
- **Open:** A/B falling back to the old slot is designed behaviour but isn't guaranteed on walleye; 18.1 may not run cleanly on data that 22.2 already started upgrading.
- **Sources:** https://wiki.lineageos.org/devices/walleye/upgrade/ , https://github.com/LineageOS/android_vendor_lineage/blob/lineage-22.2/prebuilt/common/bin/backuptool_ab.sh , https://github.com/LineageOS/android_packages_apps_Settings/blob/lineage-18.1/res/xml/development_settings.xml
- **Fixed by:** Architect (source-verified review)
- **Used:** https://xdaforums.com/t/lineageos-version-upgrade-with-broken-usb-port.4805941/
- **Branch:** 11.2 Transport, logistics, and maritime systems

## XDA import evidence (2026-11-05)
- **Proof:** thanked/liked only; no completed upgrade. The asker thanked the procedure and confirmed no GApps were installed. Another user liked the answer; the export truncates that later quoted follow-up. This adds usage evidence, not a successful-upgrade claim; existing Architect source verification is unchanged.
- **Sources:** https://xdaforums.com/posts/90801314/
- **Used:** https://xdaforums.com/posts/90801314/
- **Fixed by:** termuxSolutions (XDA); existing Architect source-review attribution is retained.
