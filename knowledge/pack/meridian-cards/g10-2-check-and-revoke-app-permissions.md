# Check and revoke app permissions
- **Question:** How do I check what permissions an Android app actually has, and revoke the ones it doesn't need?
- **Also asked as:** how to see which permissions an app has; revoke app permissions Android; remove unnecessary app permissions
- **Answer:** Open Settings > Apps > [app] > Permissions to see the full list of permissions the app currently holds, and revoke anything not needed by toggling it off. For a quick audit over adb, list the package's permissions with `adb shell dumpsys package <package> | grep -i permission` and revoke one with `adb shell pm revoke <package> <permission>`, or grant it back with `adb shell pm grant <package> <permission>`; only runtime (dangerous) permissions can be revoked this way.
- **Problem:** Users install apps that request more permissions than necessary, or keep stale permissions after a feature was removed, increasing privacy risk and surface for misuse.
- **Symptoms:** Permission screen shows many entries including sensors, location, or contacts the app never uses; revoking via the UI sometimes reappears after an update.
- **Steps:**
  1. Open Settings > Apps > [app] > Permissions and read each entry.
  2. For each permission, confirm the app actually uses it; revoke the rest by toggling them off.
  3. To script it over adb: `adb shell dumpsys package <package> | grep -i permission`, then `adb shell pm revoke <package> <permission>` (runtime permissions only).
  4. Re-check after revoking to confirm the toggle stays off on reboot.
- **Verify:** Reopen Settings > Apps > [app] > Permissions and confirm only needed entries remain; test the affected feature still works without the revoked permission.
- **Why it works:** The Permissions screen is the authoritative source of what the app currently holds, and `pm revoke` writes the same state directly into the package manager, so both agree.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Android Settings app, Apps > [app] > Permissions; `pm` package manager commands and `dumpsys package`
- **Kind:** fix
- **Branch:** 10.2 Privacy, human rights, and responsible technology
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
