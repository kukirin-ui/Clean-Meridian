# K16. A headless browser test hangs on a page that uses WebGL
- **Question:** How do I fix a headless browser test that hangs on a page using WebGL?
- **Also asked as:** headless browser hangs on WebGL page; Chromium black screenshot WebGL; headless WebGL context timeout
- **Answer:** The headless browser hangs because without a GPU it cannot create the WebGL context, so a page waiting for it never finishes loading. Start Chromium with software rendering using `--use-angle=swiftshader --enable-unsafe-swiftshader`, and give pages a fallback so they still load when WebGL is missing.
- **Problem:** Without a GPU the headless browser cannot create the WebGL context, and a page that waits for it never finishes loading.
- **Symptoms:** The test times out on load; screenshots are black.
- **Steps:**
  1. Start Chromium with software rendering: `--use-angle=swiftshader --enable-unsafe-swiftshader`.
  2. Give pages a fallback so they still load when WebGL is missing.
- **Verify:** The page loads and the screenshot shows the background.
- **Why it works:** SwiftShader draws WebGL on the CPU.
- **How we know:** Tested: in use for every screenshot in the build workspace only (automated tests), not yet on a phone. Sources: Meridian Family build sessions, October to November 2026.
- **Open:** The card says the fix was tested only for automated tests in the build workspace, not on a phone, so phone behavior is not confirmed.
- **Tested:** in use for every screenshot in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.7 Computer networking
