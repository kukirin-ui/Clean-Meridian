# D08. Mute Google Play nags after identifying the notifier
- **Status: confirmed-by-asker**
- **Problem:** Google Play notifications persist after disabling the Store.
- **Symptoms:** Notifications may come from Play services or dependent apps rather than the Store.
- **Steps:**
  1. Long-press a notification to identify its sender. With root, a local diagnostic alternative is:
     ```sh
     su -c "dumpsys notification --noredact" | grep -E "pkg=|android.title"
     ```
     Inspect locally; the dump can contain private notification content.
  2. On Android 13+, revoke the notifier's notification permission (replace the example package with the actual sender):
     ```sh
     su -c "pm revoke com.google.android.gms android.permission.POST_NOTIFICATIONS"
     ```
  3. If the permission is system-fixed, the post's root fallback is:
     ```sh
     su -c "cmd appops set com.google.android.gms POST_NOTIFICATION ignore"
     ```
  4. This only suppresses notifications. An in-app full-screen dependency dialog requires changing the app or its dependencies, not this permission.
- **Why it works:** The notification permission/app-op acts on the package posting the message, not merely the Store.
- **Verify:** The identified unwanted notifications stop; check that wanted notifications remain available.
- **Proof:** The asker explicitly said the solution and description solved the problem. The post contained several remedies; it did not separately confirm every command.
- **Sources:**
  - https://xdaforums.com/posts/90801244/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90801244/
- **Branch:** 5.5 Windows configuration and administration
