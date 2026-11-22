# T07. termux-battery-status / termux-* command not found or hangs
- **Question:** How do I fix termux-battery-status / termux-* command not found or hangs on Android Termux?
- **Also asked as:** termux-battery-status command not found; termux-* command hangs on Android; Termux API missing error
- **Answer:** Install the `termux-api` package with `pkg install -y termux-api`, then install the Termux:API app from F-Droid and open it once to allow the permissions it asks for; the package only provides the command-line side, so the separate Termux:API app is also required.
- **Problem:** termux-api commands do not exist or never return.
- **Symptoms:** `termux-battery-status: command not found`, or the command waits forever.
- **Steps:**
  1. Install the package: `pkg install -y termux-api`.
  2. Install the Termux:API app from F-Droid (same source as Termux; Play and F-Droid builds do not mix).
  3. Open Termux:API once and allow the permissions it asks for.
- **Verify:** `timeout 10 termux-battery-status` prints JSON with "percentage".
- **Why it works:** the package is only the command-line side; the Android side is the separate Termux:API app.
- **How we know:** Not recorded in the card.
- **Sources:** Termux wiki, Termux:API; Parallel installFor rule.
- **Fixed by:** Meridian Family 2.4.3 (from Parallel's fix rules)
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
