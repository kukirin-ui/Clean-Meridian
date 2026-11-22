# Debug phone game stutters
- **Question:** My game freezes or stutters after a while — how do I find the cause?
- **Also asked as:** phone game lag fix; game stutter on Android; debug game performance phone
- **Answer:** Use Meridian Gaming to read CPU, GPU and heat, then profile the frame with `adb shell top -o %CPU,%MEM` and `adb shell dumpsys gfxinfo <package>` to find the bottleneck. The usual cause is a frame exceeding 16.7ms, often from main-thread work, allocation spikes, or thermal throttling.
- **Problem:** Game freezes or stutters after a while; user sees dropped frames, stutter, or the app freezing. symptoms: janky motion, frame drops, high temperature, app unresponsive.
- **Steps:**
  1. Open Meridian Gaming and read its CPU, GPU and heat readings.
  2. Run `adb shell top -o %CPU,%MEM` and watch the game process while it stutters.
  3. Run `adb shell dumpsys gfxinfo <package>` and check `Frame Durations` and `Janky frames`.
  4. Check `adb shell cat /sys/class/thermal/thermal_zone*/temp` for temperature.
  5. If CPU is high on the game thread, move work off the main thread; if GPU is high, reduce draw calls or texture size; if hot, lower render settings.
  6. Repeat steps 2-3 after the fix to confirm janky frames drop.
  7. If stutter only after a while, check for memory growth with `adb shell dumpsys meminfo <package>`.
  8. If throttling is the cause, reduce sustained load or lower resolution/framerate.
- **Verify:** `dumpsys gfxinfo <package>` shows fewer janky frames and lower average frame duration after the change; Meridian Gaming shows CPU/GPU below sustained limits and temperature below throttle threshold.
- **Why it works:** Frame duration and janky-frame counts come straight from the Android graphics stats, and CPU/GPU/thermal numbers show which resource is saturated, so the bottleneck is identified directly.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** UNFILLED
- **Kind:** fix
- **Branch:** 8.4 Games, interaction, and immersive media
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
