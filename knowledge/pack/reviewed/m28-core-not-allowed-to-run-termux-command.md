# M28. Meridian Core is not allowed to start a Termux command
- **Problem:** Android refuses the request because Meridian Core does not hold Termux's permission "Run commands in Termux environment". Android drops that permission when Termux is installed after the app, or reinstalled.
- **Symptoms:** `Termux did not take the job (Not allowed to start service Intent { act=com.termux.RUN_COMMAND ... } without permission com.termux.permission.RUN_COMMAND)`.
- **Steps:**
  1. Android Settings > Apps > Meridian Core > Permissions > Additional permissions > "Run commands in Termux environment" > Allow.
  2. In Termux make sure external apps are accepted: `grep allow-external-apps ~/.termux/termux.properties` should show `allow-external-apps=true`; if not, add it and run `termux-reload-settings`.
  3. Run the command again. From version 2.5.1 Parallel also restarts the job over its own link to Termux when Core is refused.
- **Why it works:** Termux runs commands for another app only if that app holds the permission and Termux allows external apps.
- **Verify:** The same command runs and prints its output.
- **Tested:** error seen on a Galaxy S26, Termux, November 2026; granting the permission is the documented fix and was not re-tested there
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
