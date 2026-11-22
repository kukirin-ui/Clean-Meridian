# K04. A secret is sent back to the caller
- **Problem:** A response that includes a server-side key hands it to every client that calls the endpoint.
- **Symptoms:** `res.json({ tokenUsed: SECRET_TOKEN, ... })`; the key is visible in the browser's network tab.
- **Steps:**
  1. Remove the secret from the response.
  2. Send only what the client needs; if the client must prove something later, issue it a separate short-lived token.
  3. Revoke the key if the endpoint was ever reachable.
- **Why it works:** Anything in a response is public to its receiver.
- **Verify:** The response body no longer contains the key.
- **Tested:** recognised by the code check in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.9 Cybersecurity (defense-first, authorized offense)
