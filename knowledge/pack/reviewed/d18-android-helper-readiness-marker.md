# D18. ADB-launched Android helper: stop waiting forever for launch completion
- **Status: own measured result**
- **Problem:** A shell-level Android helper starts but its controller hangs waiting for a finished signal.
- **Symptoms:** The helper is running while the launching app never records readiness or reconnects reliably.
- **Steps:**
  1. Record the helper's loopback address **before** launching it.
  2. Have the controller read the launch output for an explicit readiness marker instead of waiting for a nonexistent finished signal from the long-lived helper.
  3. Retain the address so the controller can reconnect after its own restart.
  4. Keep helper lifetime independent of the UI/controller; the reported implementation reattached using a one-time token. The post contains no public implementation or exact launch command; this is an implementation pattern, not an installable app.
- **Why it works:** A persistent helper does not terminate like a short command; a readiness marker gives the parent a separate completion condition.
- **Verify:** The controller sees readiness, performs a helper action, restarts, and reconnects without launching a duplicate.
- **Proof:** The author reports this hang fixed and the on-phone service tested. No public Meridian release is promised.
- **Sources:**
  - https://xdaforums.com/posts/90798378/
  - https://github.com/kukirin-ui/meridian-showcase
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90798378/
- **Branch:** 5.6 Termux and Android Linux
