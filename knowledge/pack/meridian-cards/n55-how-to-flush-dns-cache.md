# How to flush DNS cache
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Problem:** A website moved to a new server IP or fails to load in Windows 10 or 11 and you need to clear the local DNS resolver cache.
- **Steps:**
  1. Open Start, type `cmd`, right-click Command Prompt, and select Run as administrator.
  2. Type `ipconfig /flushdns` and press Enter.
  3. Confirm the output prints `Successfully flushed the DNS Resolver Cache.`
  4. Reload the website in your browser (press `Ctrl + F5` for a hard refresh).
- **Why it works:** Windows caches DNS lookup records in the DNS Client service for their TTL duration; `ipconfig /flushdns` purges all cached entries immediately.
- **Stop when:** Command Prompt confirms the cache was flushed and the domain resolves to its current IP.
- **Common mistakes:** Forgetting that Chrome, Edge, and Firefox also maintain an internal browser DNS cache (`chrome://net-internals/#dns`) separate from Windows.
- **Sources:** Microsoft Learn, "ipconfig", https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
- **Area:** windows
