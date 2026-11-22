# Battery cycle count
- **Question:** What is a battery's cycle count, and how do I check it on a phone?
- **Also asked as:** how to check battery cycle count on Android; what is battery cycle count; checking battery health on Android phone
- **Answer:** A cycle count is how many full charge-discharge cycles the battery has gone through; partial charges add up (two charges from 50% to 100% make about one cycle). Android 14 and later report it to the system, and some phones show it in Settings (for example About phone > Battery information on Pixels); otherwise read it over adb or from the kernel file where the phone exposes it.
- **Problem:** Users want to know how many times a battery has been charged/discharged to judge remaining life, or why a phone shows degraded performance. Symptoms: battery health screens missing or showing only voltage/temperature.
- **Steps:**
  1. Look in Settings first: About phone > Battery information (Pixel, Android 14+), or the maker's diagnostics app (Samsung Members > Diagnostics, for example).
  2. Over adb: `adb shell dumpsys battery` lists level, voltage, temperature and health, and on newer Android versions more battery fields.
  3. Some phones expose the kernel counter: `adb shell cat /sys/class/power_supply/battery/cycle_count` (the file is missing or unreadable on many phones).
  4. Compare the count with the maker's rating; many phone batteries are rated to keep about 80% of their capacity after a few hundred to about a thousand cycles.
- **Verify:** The count you read is a whole number that grows slowly with use; if no source shows it, the phone does not expose it without root.
- **Why it works:** The battery's fuel gauge counts discharged charge and turns it into cycles; Android 14 and later pass that value to the system and to apps.
- **How we know:** Written by a model from its own knowledge, then corrected by Claude (2026-11-22): the Termux-only and laptop commands were removed (dumpsys needs adb, and Termux cannot read a laptop's battery). Not checked on a phone.
- **Sources:** Android 14 BatteryManager (EXTRA_CYCLE_COUNT); Linux kernel power_supply class (cycle_count attribute)
- **Kind:** reference
- **Branch:** 4.7 Energy, sustainability, and resource systems
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
