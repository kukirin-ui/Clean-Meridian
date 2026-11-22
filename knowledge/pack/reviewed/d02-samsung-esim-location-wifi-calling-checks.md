# D02. Samsung: location or calls fail on eSIM (Wi-Fi Calling / eSIM / location checks)
- **Problem:** location or calling misbehaves on a Galaxy with an eSIM.
- **Steps:**
  1. Settings > Connections > Wi-Fi Calling: pick the right SIM/eSIM, switch it on, and set the emergency address.
  2. Test the eSIM line on its own: make a call and send an SMS on mobile data with Wi-Fi off, then on Wi-Fi only (Airplane mode on, Wi-Fi back on).
  3. `adb shell dumpsys location`: check that providers are enabled and look at "Last Known Locations".
  4. `adb shell dumpsys appops` (or `adb shell cmd appops get <pkg>`): check the app's COARSE_LOCATION/FINE_LOCATION mode isn't ignore/deny.
  5. If it still fails: Settings > General management > Reset > Reset mobile network settings, then contact the carrier (WFC provisioning, APN).
- **Verify:** a test call shows the Wi-Fi Calling indicator, `dumpsys location` shows a fresh fix, and the app's appops show allow/foreground.
- **Sources:** https://www.samsung.com/us/support/answer/ANS10001348/ , https://www.samsung.com/us/support/troubleshoot/TSG10004906/ , https://developer.android.com/tools/dumpsys , https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/core/java/android/app/AppOps.md
- **Fixed by:** XDA bot (termuxSolutions), confirmed by Alen
- **Used:** XDA reply, confirmed by Alen (post link not on file)
- **Branch:** 5.6 Termux and Android Linux
