# Check battery health on Android
- **Question:** How do I check my phone's battery health and whether it's degrading?
- **Also asked as:** check battery health Android; is my battery degrading; Android battery health command
- **Answer:** Check Settings first (Battery > Battery health or Battery information on phones that show it). Over adb, `adb shell dumpsys battery` gives health, voltage and temperature, and `adb shell dumpsys batterystats | grep -i capacity` shows the estimated and learned capacity, which you compare with the rated capacity. An app such as AccuBattery estimates capacity over several charges without root.
- **Problem:** Users want to know if the battery is still holding charge or has degraded, but the status icon and settings screen do not show a health percentage.
- **Symptoms:** level drops fast after a full charge, the phone shuts down early at a non-zero percentage, the battery gets hot quickly, or the back is swelling.
- **Steps:**
  1. Settings: look for Battery health or Battery information (it differs by maker and Android version).
  2. Over adb: `adb shell dumpsys battery` and read `health` (2 means good), `voltage` (mV) and `temperature` (tenths of °C).
  3. `adb shell dumpsys batterystats | grep -i capacity` shows the estimated battery capacity and, on many phones, the min and max learned capacity in mAh.
  4. Divide the learned capacity by the rated capacity (on the box or spec sheet): about 80% or less means a worn battery.
  5. Without adb, run AccuBattery for a few full charges and read its health estimate.
  6. A swelling battery is a safety issue: stop charging it and have it replaced.
- **Verify:** Two readings a few days apart give a similar learned capacity, and it is lower than the rated capacity by the wear you expect for the phone's age.
- **Why it works:** The fuel gauge learns the real full-charge capacity over charge cycles; comparing it with the rated capacity shows the wear.
- **How we know:** Written by a model from its own knowledge, then corrected by Claude (2026-11-22): the invented batterystats field names and root-only tools were removed. Not checked on a phone.
- **Sources:** Android dumpsys documentation (battery, batterystats); Android BatteryManager documentation
- **Kind:** fix
- **Branch:** 4.7 Energy, sustainability, and resource systems
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
