# M28. Meridian Core is not allowed to start a Termux command
- **Question:** How do I fix "Termux did not take the job (Not allowed to start service Intent { act=com.termux.RUN_COMMAND ... } without permission com.termux.permission.RUN_COMMAND)" when running a Termux command from Meridian Core?
- **Also asked as:** Termux did not take the job (Not allowed to start service Intent { act=com.termux.RUN_COMMAND ... } without permission com.termux.permission.RUN_COMMAND); Meridian Core not allowed to run Termux command; grant Run commands in Termux environment permission
- **Answer:** Android refuses the request because Meridian Core lacks Termux's permission "Run commands in Termux environment". Grant it in Android Settings > Apps > Meridian Core > Permissions > Additional permissions > "Run commands in Termux environment" > Allow, and in Termux ensure external apps are accepted with `grep allow-external-apps ~/.termux/termux.properties` showing `allow-external-apps=true` (add it and run `termux-reload-settings` if not). Then run the command again; from version 2.5.1 Parallel also restarts the job over its own link to Termux when Core is refused.
- **Problem:** Android refuses the request because Meridian Core does not hold Termux's permission "Run commands in Termux environment". Android drops that permission when Termux is installed after the app, or reinstalled.
- **Symptoms:** `Termux did not take the job (Not allowed to start service Intent { act=com.termux.RUN_COMMAND ... } without permission com.termux.permission.RUN_COMMAND)`.
- **Steps:**
  1. Android Settings > Apps > Meridian Core > Permissions > Additional permissions > "Run commands in Termux environment" > Allow.
  2. In Termux make sure external apps are accepted: `grep allow-external-apps ~/.termux/termux.properties` should show `allow-external-apps=true`; if not, add it and run `termux-reload-settings`.
  3. Run the command again. From version 2.5.1 Parallel also restarts the job over its own link to Termux when Core is refused.
- **Verify:** The same command runs and prints its output.
- **Why it works:** Termux runs commands for another app only if that app holds the permission and Termux allows external apps.
- **How we know:** Tested: error seen on a Galaxy S26, Termux, November 2026; granting the permission is the documented fix and was not re-tested there. Sources: Meridian Family build sessions, October to November 2026.
- **Open:** The card says granting the permission is the documented fix but was not re-tested on the Galaxy S26 where the error was seen. The card does not state what to do if `grep allow-external-apps ~/.termux/termux.properties` shows anything other than `allow-external-apps=true` beyond adding it and running `termux-reload-settings`.
- **Tested:** error seen on a Galaxy S26, Termux, November 2026; granting the permission is the documented fix and was not re-tested there
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
