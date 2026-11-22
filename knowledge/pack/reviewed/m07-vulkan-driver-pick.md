# M07. Pick the Vulkan driver that Termux models use
- **Question:** Which Vulkan driver does Termux llama-server use, and how do I pick the right one?
- **Also asked as:** which Vulkan driver does Termux llama-server use; ggml_vulkan: No devices found fix; Termux llama-server GPU speed equals CPU speed
- **Answer:** Pick it in Chat > menu > Tweaks > Drivers: Android's own driver, Mesa Turnip (Adreno) or the Mesa wrapper. The pick is written to `~/.meridian/vk_icd` and every model start, speed test and build check uses it. If vulkaninfo is broken, `pkg install -y vulkan-tools vulkan-loader-android libc++`, or tap Repair Vulkan in Parallel.
- **Problem:** llama-server or llama-bench in Termux uses the wrong Vulkan driver or none.
- **Symptoms:** `ggml_vulkan: No devices found`, or GPU speed equals CPU speed.
- **Steps:**
  1. Chat > menu > Tweaks > Drivers: read the Vulkan driver card and its vulkaninfo summary.
  2. Pick Android's own driver, Mesa Turnip (Adreno 6xx to 8xx) or the Mesa wrapper; Chat installs a missing Mesa package from x11-repo and writes the pick to `~/.meridian/vk_icd` (Android's own driver removes the file).
  3. Chat's llama-server, its speed test and the build check use that pick.
  4. If vulkaninfo is broken: `pkg install -y vulkan-tools vulkan-loader-android libc++` (Parallel shows Repair Vulkan on a "CANNOT LINK EXECUTABLE" error).
- **Verify:** `cat ~/.meridian/vk_icd` shows the pick (or no file for Android's own driver); the speed test reports GPU layers.
- **Why it works:** Each start exports `VK_ICD_FILENAMES` from `~/.meridian/vk_icd`, so the Vulkan loader uses the same driver every time.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (apps/chat/web/tweaks-pro.js (Drivers); chat.js (VK_ICD_FILENAMES)) on 2026-11-22. Not run on a phone for this check.
- **Sources:** apps/chat/web/tweaks-pro.js (Drivers); apps/chat/web/chat.js (model start script); Khronos Vulkan loader documentation.
- **Fixed by:** Meridian Family 2.4.3 build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
