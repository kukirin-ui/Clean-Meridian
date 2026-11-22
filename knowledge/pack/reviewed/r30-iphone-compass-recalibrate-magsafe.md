# R30. iPhone compass pointing the wrong way (MagSafe / calibration)
- **Question:** How do I fix iPhone compass pointing the wrong way with MagSafe / calibration?
- **Also asked as:** iPhone compass wrong direction; compass off by degrees iPhone; MagSafe case compass calibration
- **Answer:** Turn on Compass Calibration in Settings → Privacy & Security → Location Services → System Services, then open Compass and move the phone in a figure-8 until it settles. Remove the MagSafe case, wallet, and magnetic strap for a minute and re-test, since magnets near the sensor bias the magnetometer; if it is still wrong with nothing attached, run Apple Diagnostics or contact support for a possible sensor fault.
- **Problem:** Built-in Compass (or Maps heading) is offset — e.g. blue line ≠ real facing direction. Compass off by tens of degrees; worse with MagSafe case, wallet, or wrist strap attached.
- **Symptoms:** Compass off by tens of degrees; worse with MagSafe case, wallet, or wrist strap attached.
- **Steps:**
  1. Settings → Privacy & Security → Location Services → System Services → turn Compass Calibration on.
  2. Open Compass and move the phone in a figure-8 until it settles.
  3. Remove MagSafe case, wallet, and magnetic strap for a minute and re-test — magnets near the sensor are a common false reading.
  4. Still wrong with nothing attached: Apple Diagnostics / support — possible sensor fault.
- **Verify:** Compass needle matches a known landmark or another trusted compass with the case off.
- **Why it works:** iOS needs calibration enabled and a clean magnetic environment; MagSafe magnets bias the magnetometer.
- **How we know:** Fixed by: termuxSolutions (X Presence); Used: https://x.com/termuxSolutions/status/2110392040252969158 ; https://x.com/termuxSolutions/status/2110408916764909955
- **Sources:** Apple Support — Calibrate your iPhone compass; MagSafe magnetic interference notes
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2110392040252969158 ; https://x.com/termuxSolutions/status/2110408916764909955
- **Branch:** 5.6 Termux and Android Linux
