# Check if a game is GPU-bound
- **Question:** How do I tell whether a game is actually using the GPU, or just the CPU?
- **Also asked as:** how to check if a game is GPU bound; is my game CPU or GPU bound on Android; check GPU usage in a game
- **Answer:** Use Meridian Gaming's GPU and CPU readings while the game runs: if GPU utilization stays near 100% while the CPU cores are mostly idle, the game is GPU-bound. If the CPU is at full utilization and GPU usage is low, it is CPU-bound. For a quick second opinion, watch the game's own frame-time or FPS counter alongside the GPU clock and memory usage.
- **Problem:** A user wants to know whether a game is limited by the GPU or by the CPU, so they can decide whether to lower graphics settings, raise the resolution, or optimize the app. Symptoms: stutter, low FPS, high temperature, or the frame rate not improving after a graphics change.
- **Symptoms:** GPU utilization near 100% with idle CPU cores, or high CPU usage with low GPU usage, or stutter that does not improve with graphics changes.
- **Steps:**
  1. Open Meridian Gaming and start the game.
  2. Read the CPU and GPU utilization numbers while the game is playing.
  3. Compare GPU utilization to CPU utilization: GPU near 100% with low CPU means GPU-bound; high CPU with low GPU means CPU-bound.
  4. Check the game's own FPS or frame-time counter to confirm the bottleneck.
  5. If GPU-bound, lower texture/shadow/anti-aliasing settings or reduce resolution; if CPU-bound, close background apps or lower draw calls.
  6. Re-check Meridian Gaming's readings to see utilization move in the expected direction.
- **Verify:** Re-run the same game and confirm the utilization reading matches the bottleneck you identified: GPU-bound games should show high GPU use and stable or improved FPS after lowering settings; CPU-bound games should show high CPU use and improved FPS after reducing load.
- **Why it works:** GPU and CPU utilization reported by the Gaming card reflect actual work each unit is doing, so a mismatch between them reveals which unit is the limiting factor.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** UNFILLED
- **Kind:** fix
- **Branch:** 8.4 Games, interaction, and immersive media
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
