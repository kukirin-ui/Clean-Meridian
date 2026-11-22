# M01. Meridian Core says the helper is not running
- **Problem:** Gaming, Parallel or Chat say Core is not running, or Core shows no helper, so readings, Isolate, Release RAM and High priority do nothing.
- **Symptoms:** Self-test "helper running" fails; Gaming shows "needs Core"; High priority reports 1 of 6.
- **Steps:**
  1. Open Core (centre of the menu) and tap Connect. Wireless debugging must be on to start the helper.
  2. First time only: Core > Pair > Start pairing. Type the 6-digit code in the notification while Settings stays in front.
  3. After "helper on this phone" Wi-Fi may go off; after a reboot start it once more with Reconnect.
  4. Run one Core/ADB helper at a time: stop the old standalone Core if it is still installed and running.
  5. If High priority still shows 1 of 6, stop and start the helper in Core once.
- **Why it works:** The helper is an app_process started over ADB; every elevated action of the family goes through it.
- **Verify:** Menu gear > Self-test: "Core service", "helper running" and "helper runs commands" all pass.
- **Sources:** Meridian Family README 2.2.0, 2.3.4 (app documentation).
- **Fixed by:** Meridian Family 2.4.3 build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
