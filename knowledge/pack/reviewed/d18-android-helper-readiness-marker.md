# D18. ADB-launched Android helper: stop waiting forever for launch completion
- **Question:** How do I stop an ADB-launched Android helper from hanging forever waiting for launch completion?
- **Also asked as:** ADB-launched Android helper hangs waiting for launch completion; Android helper controller never sees readiness marker; helper running but launching app never records readiness
- **Answer:** A shell-level Android helper starts but its controller hangs waiting for a finished signal that the long-lived helper never sends. Record the helper's loopback address before launching it, have the controller read the launch output for an explicit readiness marker instead of waiting for a nonexistent finished signal, retain the address so the controller can reconnect after its own restart, and keep helper lifetime independent of the UI/controller; the reported implementation reattached using a one-time token.
- **Problem:** A shell-level Android helper starts but its controller hangs waiting for a finished signal.
- **Symptoms:** The helper is running while the launching app never records readiness or reconnects reliably.
- **Steps:**
  1. Record the helper's loopback address before launching it.
  2. Have the controller read the launch output for an explicit readiness marker instead of waiting for a nonexistent finished signal from the long-lived helper.
  3. Retain the address so the controller can reconnect after its own restart.
  4. Keep helper lifetime independent of the UI/controller; the reported implementation reattached using a one-time token.
- **Verify:** The controller sees readiness, performs a helper action, restarts, and reconnects without launching a duplicate.
- **Why it works:** A persistent helper does not terminate like a short command; a readiness marker gives the parent a separate completion condition.
- **How we know:** The author reports this hang fixed and the on-phone service tested; Fixed by: termuxSolutions (XDA); Used: https://xdaforums.com/posts/90798378/.
- **Open:** The post contains no public implementation or exact launch command, so the exact readiness marker text and one-time token mechanism are not specified. No public Meridian release is promised, so this is an implementation pattern rather than an installable app.
- **Proof:** The author reports this hang fixed and the on-phone service tested. No public Meridian release is promised.
- **Sources:**
  - https://xdaforums.com/posts/90798378/
  - https://github.com/kukirin-ui/meridian-showcase
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90798378/
- **Branch:** 5.6 Termux and Android Linux
