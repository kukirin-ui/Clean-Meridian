# Battery cycle count
- **Question:** What is a battery's cycle count, and how do I check it on a phone or with a tool?
- **Also asked as:** how to check battery cycle count on Android; what is battery cycle count; checking battery health on Android phone
- **Answer:** A battery cycle count is the number of full charge and discharge cycles the battery has experienced; a cycle may be partial, so counts accumulate over many partial charges. On phones, check it with `dumpsys battery` (no root needed) and look for the `cycles` field; on laptops, `upower -i /org/freedesktop/UPower/devices/battery_BAT0` shows `cycle count`. Termux has no standard cycle-count tool, so use the system interfaces instead.
- **Problem:** Users want to know how many times a battery has been charged/discharged to judge remaining life, or why a phone shows degraded performance. Symptoms: battery health screens missing or showing only voltage/temperature, or no way to see cycles without root.
- **Steps:**
  1. Open Termux and update: `pkg update && pkg upgrade`.
  2. Check a phone: run `dumpsys battery` and look for the `cycles` field in the output.
  3. Check a laptop: run `upower -i /org/freedesktop/UPower/devices/battery_BAT0` and read the `cycle count` line.
  4. If `upower` is missing, install it with `pkg install upower`.
  5. Record the value and compare it to the manufacturer's rated capacity to estimate remaining life.
- **Verify:** The command prints a numeric cycle count; at new the value is typically 0 for modern phones, rising with use. If `dumpsys battery` shows no `cycles` line, the kernel or battery driver does not expose it and root or a vendor tool is required.
- **Why it works:** Cycle count is tracked by the battery fuel gauge in the phone's power chip, and tools read it through the Android `dumpsys` interface or the UPower D-Bus interface, so the reported number reflects actual charge cycles rather than estimates.
- **How we know:** Written by a model from its own knowledge. Not tested, and its sources were not opened.
- **Sources:** Android `dumpsys battery` documentation; UPower `upower` manual
- **Kind:** reference
- **Branch:** 4.7 Energy, sustainability, and resource systems
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
