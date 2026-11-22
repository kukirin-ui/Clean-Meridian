# M01. Meridian Core says the helper is not running
- **Question:** How do I fix Core saying the helper is not running?
- **Also asked as:** Core says helper is not running; helper running self-test fails; High priority reports 1 of 6
- **Answer:** The Core helper is not running, so readings, Isolate, Release RAM and High priority do nothing. Open Core and tap Connect with wireless debugging on, then pair using the 6-digit code from the notification; run one Core/ADB helper at a time and stop any old standalone Core, and if High priority still reports only 1 accepted step, stop and start the helper in Core once.
- **Problem:** Gaming, Parallel or Chat say Core is not running, or Core shows no helper, so readings, Isolate, Release RAM and High priority do nothing.
- **Symptoms:** Self-test "Core helper (ADB)" says not running; Gaming shows "needs Core"; High priority reports that only 1 of its steps was accepted.
- **Steps:**
  1. Open Core (centre of the menu) and tap Connect. Wireless debugging must be on to start the helper.
  2. First time only: Core > Pair > Start pairing. Type the 6-digit code in the notification while Settings stays in front.
  3. After "helper on this phone" Wi-Fi may go off; after a reboot start it once more with Reconnect.
  4. Run one Core/ADB helper at a time: stop the old standalone Core if it is still installed and running.
  5. If High priority still reports only 1 accepted step, stop and start the helper in Core once.
- **Verify:** Menu gear > Self-test: "Core service", "Core helper (ADB)" and "Helper runs commands" all pass.
- **Why it works:** The helper is an app_process started over ADB; every elevated action of the family goes through it.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (apps/core/web/core.js; HubActivity.java selfTestJson; AppPriority.java) on 2026-11-22. Not run on a phone for this check.
- **Sources:** Meridian Family README 2.2.0, 2.3.4 (app documentation).
- **Fixed by:** Meridian Family 2.4.3 build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
