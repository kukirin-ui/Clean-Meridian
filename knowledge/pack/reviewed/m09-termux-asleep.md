# M09. "Termux was asleep" or the command waits forever
- **Question:** How do I fix "Termux was asleep" or a command that waits forever?
- **Also asked as:** Termux still waiting connecting; Not allowed to start service app is in background; Termux background battery restriction
- **Answer:** Android blocks the command because Termux has no running process, so the service cannot start while Termux is in the background. Open Termux once and leave it for a second, then run again, and set Termux to Unrestricted in Android battery settings (on Samsung, add Termux under Device care > Battery > Background usage limits > Never sleeping apps). For long jobs, use `termux-wake-lock` from termux-api.
- **Problem:** Android blocks the command because Termux has no running process. Symptoms: "Connecting to Termux. Still waiting"; "Not allowed to start service ... app is in background".
- **Symptoms:** "Connecting to Termux. Still waiting"; "Not allowed to start service ... app is in background".
- **Steps:**
  1. Open Termux once and leave it for a second, then run again.
  2. Android battery: set Termux to Unrestricted.
  3. Samsung: Device care > Battery > Background usage limits > Never sleeping apps > add Termux.
  4. For long jobs: `termux-wake-lock` (termux-api).
- **Verify:** Parallel Console `echo ok` returns within a few seconds.
- **Why it works:** Android does not let a background app start Termux's service unless Termux is allowed to run.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (apps/parallel/web/index.html (asleep detection, Open Termux)) on 2026-11-22. Not run on a phone for this check.
- **Sources:** Android background execution limits documentation; Parallel System check.
- **Fixed by:** Meridian Family 2.4.3 build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
