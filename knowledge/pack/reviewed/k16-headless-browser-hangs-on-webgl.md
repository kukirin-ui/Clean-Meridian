# K16. A headless browser test hangs on a page that uses WebGL
- **Problem:** Without a GPU the headless browser cannot create the WebGL context, and a page that waits for it never finishes loading.
- **Symptoms:** The test times out on load; screenshots are black.
- **Steps:**
  1. Start Chromium with software rendering: `--use-angle=swiftshader --enable-unsafe-swiftshader`.
  2. Give pages a fallback so they still load when WebGL is missing.
- **Why it works:** SwiftShader draws WebGL on the CPU.
- **Verify:** The page loads and the screenshot shows the background.
- **Tested:** in use for every screenshot in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.7 Computer networking
