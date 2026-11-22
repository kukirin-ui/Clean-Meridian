# M02. Termux blocked Parallel (run permission or allow-external-apps)
- **Question:** How do I fix Termux blocked Parallel (run permission or allow-external-apps)?
- **Also asked as:** Termux blocked Parallel: the Termux command permission is off; Connecting to Termux never ends; allow-external-apps Parallel Termux
- **Answer:** Termux blocks Parallel because the app lacks the RUN_COMMAND permission and/or allow-external-apps is not enabled. Install Termux from F-Droid, grant the "Run commands in Termux environment" permission when Android asks (Parallel shows Allow Termux commands or Fix Termux connection), then set allow-external-apps=true in ~/.termux/termux.properties and run termux-reload-settings.
- **Problem:** A command from Parallel, Chat or Gaming never reaches Termux. Symptoms: "Termux blocked Parallel: the Termux command permission is off", or "Connecting to Termux" never ends.
- **Symptoms:** "Termux blocked Parallel: the Termux command permission is off", or "Connecting to Termux" never ends.
- **Steps:**
  1. Install Termux from F-Droid (not Play).
  2. Allow the "Run commands in Termux environment" permission when Android asks; under a blocked command Parallel shows Allow Termux commands or Fix Termux connection.
  3. In Termux: `mkdir -p ~/.termux && grep -q '^allow-external-apps=true' ~/.termux/termux.properties || echo 'allow-external-apps=true' >> ~/.termux/termux.properties`, then `termux-reload-settings`.
  4. Open Termux once so it has a running process, then run the command again.
- **Verify:** `grep allow-external-apps ~/.termux/termux.properties` prints `allow-external-apps=true`; Parallel Console `echo ok` prints ok with exit 0.
- **Why it works:** Termux accepts RUN_COMMAND only from apps holding its permission and only when allow-external-apps is true.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (apps/parallel/web/index.html termActs; Parallel MainActivity/TermuxResult messages) on 2026-11-22. Not run on a phone for this check.
- **Sources:** Termux wiki RUN_COMMAND Intent; Parallel System check output.
- **Fixed by:** Meridian Family 2.4.3 build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
