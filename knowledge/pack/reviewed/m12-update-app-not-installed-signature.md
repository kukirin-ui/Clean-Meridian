# M12. Updating a Meridian app fails with "App not installed"
- **Problem:** Android refuses to install a new Meridian APK over the one already on the phone.
- **Symptoms:** "App not installed", "package conflicts with an existing package", or "The app is not compatible" when tapping the new APK; installing an `-unsigned.apk` file fails every time.
- **Steps:**
  1. Check the file name: an APK ending in `-unsigned.apk` cannot be installed. Sign it first (card M13).
  2. Use APKs signed with the same family key as the installed apps. An APK signed with any other key cannot update them.
  3. Check the version: the new `versionCode` must not be lower than the installed one (Android Settings > Apps > the app > App details shows the version name).
  4. Only if you must change the key: uninstall the old app first. This deletes that app's data on the phone, so export what you need before.
  5. Install Core first, then Chat, Gaming, Parallel and NullCloud.
- **Why it works:** Android only lets an update replace an installed app when both are signed with the same certificate and the version does not go down; unsigned APKs are rejected outright.
- **Verify:** The installer finishes with "App installed" and the app opens with its old data still there.
- **Sources:** Android developer docs "Sign your app" (app updates need the same certificate); tools/sign-all.sh; tools/build-app.sh (unsigned output).
- **Fixed by:** Meridian Family build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
