# D08. Mute Google Play nags after identifying the notifier
- **Question:** How do I mute Google Play notifications after identifying the notifier?
- **Also asked as:** how to stop Google Play notifications after disabling the Store; revoke notification permission for com.google.android.gms; mute Google Play notification nags Android 13
- **Answer:** Identify the notification sender by long-pressing the notification, or with root run `su -c "dumpsys notification --noredact" | grep -E "pkg=|android.title"` and inspect the dump. Then revoke the notifier's notification permission with `su -c "pm revoke com.google.android.gms android.permission.POST_NOTIFICATIONS"`, or if the permission is system-fixed use `su -c "cmd appops set com.google.android.gms POST_NOTIFICATION ignore"`. This only suppresses notifications; a full-screen dependency dialog needs changing the app or its dependencies.
- **Problem:** Google Play notifications persist after disabling the Store.
- **Symptoms:** Notifications may come from Play services or dependent apps rather than the Store.
- **Steps:**
  1. Long-press a notification to identify its sender. With root, a local diagnostic alternative is: `su -c "dumpsys notification --noredact" | grep -E "pkg=|android.title"`
  2. Inspect locally; the dump can contain private notification content.
  3. On Android 13+, revoke the notifier's notification permission (replace the example package with the actual sender): `su -c "pm revoke com.google.android.gms android.permission.POST_NOTIFICATIONS"`
  4. If the permission is system-fixed, the post's root fallback is: `su -c "cmd appops set com.google.android.gms POST_NOTIFICATION ignore"`
  5. This only suppresses notifications. An in-app full-screen dependency dialog requires changing the app or its dependencies, not this permission.
- **Verify:** The identified unwanted notifications stop; check that wanted notifications remain available.
- **Why it works:** The notification permission/app-op acts on the package posting the message, not merely the Store.
- **How we know:** The asker explicitly said the solution and description solved the problem. The post contained several remedies; it did not separately confirm every command.
- **Open:** The card says the post contained several remedies but did not separately confirm every command. The dump from `dumpsys notification --noredact` can contain private notification content.
- **Proof:** The asker explicitly said the solution and description solved the problem. The post contained several remedies; it did not separately confirm every command.
- **Sources:**
  - https://xdaforums.com/posts/90801244/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90801244/
- **Branch:** 5.5 Windows configuration and administration
