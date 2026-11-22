# How to flush DNS on Android
- **Question:** How do I flush DNS on Android?
- **Also asked as:** how to clear DNS cache on Android; Android website shows old IP after DNS change; flush DNS cache Android phone
- **Answer:** On Android, toggle Airplane mode on for 10 seconds and turn it off to reset active network interfaces, then close and reopen the browser from recent apps because browsers keep a separate DNS cache. On Chrome for Android, open `chrome://net-internals/#dns` in the address bar and tap Clear host cache. If the old address persists across apps, restart the phone to clear the system resolver cache.
- **Problem:** A website shows an old IP address or fails to load after a DNS (Domain Name System) record changes, and you need to clear cached name lookups on Android.
- **Symptoms:** A website shows an old IP address or fails to load after a DNS (Domain Name System) record changes.
- **Steps:**
  1. Toggle Airplane mode on for 10 seconds, then turn it off to reset active network interfaces.
  2. Close the browser completely from the recent apps screen and reopen it, as browsers keep a separate DNS cache.
  3. On Chrome for Android, open `chrome://net-internals/#dns` in the address bar and tap Clear host cache.
  4. If the old address persists across apps, restart the phone to clear the system resolver cache.
- **Verify:** Stop when: The domain resolves to the updated IP address or loads the current site.
- **Why it works:** Android 10 and newer cache DNS answers inside the system resolver service, which unprivileged apps cannot flush directly. Restarting the network interface, browser cache, or device forces fresh queries.
- **How we know:** Not recorded in the card.
- **Open:** The card says Android 10 and newer cache DNS answers inside the system resolver service, which unprivileged apps cannot flush directly, and warns that running `ndc resolver flushdefaultif` in unrooted Termux fails because Android restricts that service to system privileges. The card does not say which of the steps is sufficient in a given case, only that you stop when the domain resolves to the updated IP address or loads the current site.
- **Kind:** method
- **Branch:** 5.7 Computer networking
- **Stop when:** The domain resolves to the updated IP address or loads the current site.
- **Common mistakes:** Running `ndc resolver flushdefaultif` in unrooted Termux, which fails because Android restricts that service to system privileges. Clearing only website cookies instead of host cache.
- **Sources:** Android Open Source Project, "DNS Resolver", https://source.android.com/docs/core/ota/modular-system/dns-resolver, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
