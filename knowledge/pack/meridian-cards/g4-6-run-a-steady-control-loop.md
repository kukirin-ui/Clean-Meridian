# Run a steady control loop
- **Question:** How do I run a robot's control loop at a steady rate on Android?
- **Also asked as:** how to run a control loop at fixed frequency on Android; steady control loop rate Android; fixed timestep control loop Android
- **Answer:** Use a monotonic clock and sleep to the next tick instead of sleeping a fixed interval: compute `now + period - elapsed` so drift never accumulates. In Kotlin, wrap the loop body in `while (isActive) { val next = SystemClock.elapsedRealtimeNanos() + periodNs; ... sleep until next }`. For a hardware loop, use a dedicated timer or `Handler`/`Choreographer` only if the rate is not safety-critical; a real-time loop should run on its own thread with a `while` + `Thread.sleep` and a watchdog that resets the loop if it falls behind.
- **Problem:** A control loop runs at uneven or jittery intervals because `Thread.sleep` and `System.nanoTime` drift, or because the UI thread blocks. Symptoms: oscillation, instability, or the robot reacting late and unevenly. The user wants a fixed-rate loop that stays on schedule regardless of how long the work takes.
- **Symptoms:** Uneven loop timing, oscillation, or the robot reacting late; timestamps show jitter or drift.
- **Steps:**
  1. Pick a period, e.g. 10 ms for 100 Hz: `val periodNs = 10_000_000L`.
  2. Run the loop on a dedicated thread, not the main thread: `val t = HandlerThread("ctrl"); t.start(); val looper = t.looper`.
  3. In the loop, record the start time: `val start = SystemClock.elapsedRealtimeNanos()`.
  4. Do the control work, then sleep until the next tick: `val next = start + periodNs; val sleepNs = next - SystemClock.elapsedRealtimeNanos(); if (sleepNs > 0) Thread.sleep(sleepNs / 1_000_000, (sleepNs % 1_000_000) / 1000)`.
  5. Add a watchdog: if `SystemClock.elapsedRealtimeNanos() - start > periodNs * 2`, reset the loop or log a fault.
  6. Verify with a timestamp log and confirm the interval stays within a few percent of the target.
- **Verify:** Log `elapsedRealtimeNanos` at the top of each iteration and plot the delta; it should stay within a few percent of the target period. Check that the loop thread is not the main thread and that no blocking call (synchronized block, disk I/O, heavy math) runs inside it.
- **Why it works:** `elapsedRealtimeNanos` is monotonic and not affected by CPU frequency scaling, and sleeping to an absolute next tick prevents the cumulative drift that `sleep(period)` accumulates every iteration. A watchdog catches stalls so the loop can be reset before the robot becomes unstable.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Android developer documentation on SystemClock.elapsedRealtimeNanos and HandlerThread
- **Kind:** fix
- **Branch:** 4.6 Robotics, control, and automation
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
