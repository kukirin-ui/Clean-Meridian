# How to flush DNS on Android
- **Kind:** method
- **Branch:** 5.7 Computer networking
- **Problem:** A website shows an old IP address or fails to load after a DNS (Domain Name System) record changes, and you need to clear cached name lookups on Android.
- **Steps:**
  1. Toggle Airplane mode on for 10 seconds, then turn it off to reset active network interfaces.
  2. Close the browser completely from the recent apps screen and reopen it, as browsers keep a separate DNS cache.
  3. On Chrome for Android, open `chrome://net-internals/#dns` in the address bar and tap Clear host cache.
  4. If the old address persists across apps, restart the phone to clear the system resolver cache.
- **Why it works:** Android 10 and newer cache DNS answers inside the system resolver service, which unprivileged apps cannot flush directly. Restarting the network interface, browser cache, or device forces fresh queries.
- **Stop when:** The domain resolves to the updated IP address or loads the current site.
- **Common mistakes:** Running `ndc resolver flushdefaultif` in unrooted Termux, which fails because Android restricts that service to system privileges. Clearing only website cookies instead of host cache.
- **Sources:** Android Open Source Project, "DNS Resolver", https://source.android.com/docs/core/ota/modular-system/dns-resolver, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
- **Area:** reference
