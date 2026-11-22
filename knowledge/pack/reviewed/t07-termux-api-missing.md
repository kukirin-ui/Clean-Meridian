# T07. termux-battery-status / termux-* command not found or hangs
- **Problem:** termux-api commands do not exist or never return.
- **Symptoms:** `termux-battery-status: command not found`, or the command waits forever.
- **Steps:**
  1. Install the package: `pkg install -y termux-api`.
  2. Install the Termux:API app from F-Droid (same source as Termux; Play and F-Droid builds do not mix).
  3. Open Termux:API once and allow the permissions it asks for.
- **Why it works:** the package is only the command-line side; the Android side is the separate Termux:API app.
- **Verify:** `timeout 10 termux-battery-status` prints JSON with "percentage".
- **Sources:** Termux wiki, Termux:API; Parallel installFor rule.
- **Fixed by:** Meridian Family 2.4.3 (from Parallel's fix rules)
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
