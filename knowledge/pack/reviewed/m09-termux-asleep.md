# M09. "Termux was asleep" or the command waits forever
- **Problem:** Android blocks the command because Termux has no running process.
- **Symptoms:** "Connecting to Termux. Still waiting"; "Not allowed to start service ... app is in background".
- **Steps:**
  1. Open Termux once and leave it for a second, then run again.
  2. Android battery: set Termux to Unrestricted.
  3. Samsung: Device care > Battery > Background usage limits > Never sleeping apps > add Termux.
  4. For long jobs: `termux-wake-lock` (termux-api).
- **Why it works:** Android does not let a background app start Termux's service unless Termux is allowed to run.
- **Verify:** Parallel Console `echo ok` returns within a few seconds.
- **Sources:** Android background execution limits documentation; Parallel System check.
- **Fixed by:** Meridian Family 2.4.3 build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
