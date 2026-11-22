# How to flush DNS cache
- **Question:** How do I flush the DNS cache on Windows 10 or 11?
- **Also asked as:** how to clear DNS cache on Windows; ipconfig /flushdns not working; website not loading after server IP change Windows
- **Answer:** Open Command Prompt as administrator and run `ipconfig /flushdns`; it prints `Successfully flushed the DNS Resolver Cache.` Then reload the website with `Ctrl + F5`. Note that Chrome, Edge, and Firefox keep their own internal DNS cache, so clear those separately if needed.
- **Problem:** A website moved to a new server IP or fails to load in Windows 10 or 11 and you need to clear the local DNS resolver cache.
- **Steps:**
  1. Open Start, type `cmd`, right-click Command Prompt, and select Run as administrator.
  2. Type `ipconfig /flushdns` and press Enter.
  3. Confirm the output prints `Successfully flushed the DNS Resolver Cache.`
  4. Reload the website in your browser (press `Ctrl + F5` for a hard refresh).
- **Verify:** Command Prompt confirms the cache was flushed and the domain resolves to its current IP.
- **Why it works:** Windows caches DNS lookup records in the DNS Client service for their TTL duration; `ipconfig /flushdns` purges all cached entries immediately.
- **How we know:** Not recorded in the card.
- **Open:** The card does not say what to do if `ipconfig /flushdns` fails or prints an error; only the success message is documented.
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Stop when:** Command Prompt confirms the cache was flushed and the domain resolves to its current IP.
- **Common mistakes:** Forgetting that Chrome, Edge, and Firefox also maintain an internal browser DNS cache (`chrome://net-internals/#dns`) separate from Windows.
- **Sources:** Microsoft Learn, "ipconfig", https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
