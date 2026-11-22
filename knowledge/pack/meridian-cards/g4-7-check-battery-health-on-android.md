# Check battery health on Android
- **Question:** How do I check my phone's battery health and whether it's degrading?
- **Also asked as:** check battery health Android; is my battery degrading; Android battery health command
- **Answer:** Use `dumpsys battery` to read the current voltage, temperature and health, and `dumpsys batterystats` for cycle and capacity estimates. On a rooted phone, `smartbattery` or `AccuBattery` gives a percentage estimate; otherwise the built-in view is Settings > Battery > Battery usage.
- **Problem:** Users want to know if the battery is still holding charge or has degraded, but the status icon and settings screen do not show a health percentage.
- **Symptoms:** level stays low for a short charge, phone throttles performance unexpectedly, temperature rises quickly, or Settings shows the battery as 'not optimized' or with a red warning.
- **Steps:**
  1. Run `dumpsys battery` and look for `health=`, `level=`, `voltage=` and `temperature=`.
  2. Run `dumpsys batterystats` and look for capacity and cycle fields such as `mEstimatedCapacity`, `mFullCapacity` and `mCycleCount`.
  3. Compare current `level` against `mFullCapacity`; a large gap means the battery has lost capacity.
  4. If rooted, run `smartbattery` or `accubattery` for a percentage estimate.
  5. If not rooted, open Settings > Battery and watch whether charging time and percentage drop over days.
- **Verify:** Re-run `dumpsys battery` after a full charge and confirm `level` reaches ~100% and `health` reads `good`. Compare `mFullCapacity` from `dumpsys batterystats` with the original capacity shown at purchase to compute remaining capacity.
- **Why it works:** `dumpsys battery` reads the kernel fuel-gauge driver directly, so it reflects real cell state rather than a UI approximation; `batterystats` accumulates charge cycles and capacity over time.
- **How we know:** Written by a model from its own knowledge. Not tested, and its sources were not opened.
- **Sources:** Android `dumpsys battery` documentation; Android `dumpsys batterystats` documentation
- **Kind:** fix
- **Branch:** 4.7 Energy, sustainability, and resource systems
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
