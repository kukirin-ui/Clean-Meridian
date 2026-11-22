# D02. Samsung: location or calls fail on eSIM (Wi-Fi Calling / eSIM / location checks)
- **Question:** Samsung eSIM location or calls fail on Wi-Fi Calling / eSIM / location checks?
- **Also asked as:** Samsung eSIM location not working; Wi-Fi Calling not working on Galaxy eSIM; adb shell dumpsys location shows no location
- **Answer:** On a Galaxy with an eSIM, location or calling can misbehave because Wi-Fi Calling is bound to the wrong SIM/eSIM or the eSIM line is not tested properly. Fix it by setting Wi-Fi Calling to the correct SIM/eSIM and enabling it with an emergency address, then testing the eSIM line on mobile data with Wi-Fi off and on Wi-Fi only with Airplane mode on; if it still fails, reset mobile network settings and contact the carrier about WFC provisioning and APN. Confirm with `adb shell dumpsys location` showing a fresh fix and `adb shell dumpsys appops` showing allow/foreground for the app's COARSE_LOCATION/FINE_LOCATION mode.
- **Problem:** location or calling misbehaves on a Galaxy with an eSIM.
- **Steps:**
  1. Settings > Connections > Wi-Fi Calling: pick the right SIM/eSIM, switch it on, and set the emergency address.
  2. Test the eSIM line on its own: make a call and send an SMS on mobile data with Wi-Fi off, then on Wi-Fi only (Airplane mode on, Wi-Fi back on).
  3. `adb shell dumpsys location`: check that providers are enabled and look at "Last Known Locations".
  4. `adb shell dumpsys appops` (or `adb shell cmd appops get <pkg>`): check the app's COARSE_LOCATION/FINE_LOCATION mode isn't ignore/deny.
  5. If it still fails: Settings > General management > Reset > Reset mobile network settings, then contact the carrier (WFC provisioning, APN).
- **Verify:** a test call shows the Wi-Fi Calling indicator, `dumpsys location` shows a fresh fix, and the app's appops show allow/foreground.
- **Why it works:** Wi-Fi Calling must be bound to the correct SIM/eSIM and the eSIM line must be tested on both mobile data and Wi-Fi only; dumpsys location and appops reveal whether location providers are enabled and whether the app's location permissions are ignored or denied.
- **How we know:** Fixed by: XDA bot (termuxSolutions), confirmed by Alen. Used: XDA reply, confirmed by Alen (post link not on file).
- **Open:** The card does not record which specific app's appops to check, only the general appops command. The card does not record the exact emergency address value to set.
- **Sources:** https://www.samsung.com/us/support/answer/ANS10001348/ , https://www.samsung.com/us/support/troubleshoot/TSG10004906/ , https://developer.android.com/tools/dumpsys , https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/core/java/android/app/AppOps.md
- **Fixed by:** XDA bot (termuxSolutions), confirmed by Alen
- **Used:** XDA reply, confirmed by Alen (post link not on file)
- **Branch:** 5.6 Termux and Android Linux
