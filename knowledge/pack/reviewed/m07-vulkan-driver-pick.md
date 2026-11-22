# M07. Pick the Vulkan driver that Termux models use
- **Question:** Which Vulkan driver does Termux llama-server use, and how do I pick the right one?
- **Also asked as:** which Vulkan driver does Termux llama-server use; ggml_vulkan: No devices found fix; Termux llama-server GPU speed equals CPU speed
- **Answer:** The Vulkan loader picks the driver from the ICD file written to `~/.meridian/vk_icd`; read the list of ICDs and the vulkaninfo summary under Gaming > Advanced > GPU > Vulkan drivers for Termux, then pick the driver and write it to `~/.meridian/vk_icd`. If vulkaninfo is broken, install it with `pkg install -y vulkan-tools vulkan-loader-android libc++`.
- **Problem:** llama-server or llama-bench in Termux uses the wrong Vulkan driver or none; symptoms are `ggml_vulkan: No devices found` or GPU speed equals CPU speed.
- **Symptoms:** `ggml_vulkan: No devices found`, or GPU speed equals CPU speed.
- **Steps:**
  1. Gaming > Advanced > GPU > Vulkan drivers for Termux: read the list of ICDs and the vulkaninfo summary.
  2. Pick the driver; it is written to `~/.meridian/vk_icd`.
  3. Chat's llama-server, Chat's speed test and the Gaming benchmark use that pick.
  4. If vulkaninfo is broken: `pkg install -y vulkan-tools vulkan-loader-android libc++` (Parallel: Repair Vulkan).
- **Verify:** `cat ~/.meridian/vk_icd` shows the pick; the benchmark reports the GPU backend and offloaded layers.
- **Why it works:** The Vulkan loader selects the driver from the ICD file; the pick makes every Meridian start use the same one.
- **How we know:** Not recorded in the card.
- **Sources:** Meridian Family README 2.4.0; Khronos Vulkan loader documentation.
- **Fixed by:** Meridian Family 2.4.3 build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
