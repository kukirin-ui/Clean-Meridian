# K04. A secret is sent back to the caller
- **Question:** How do I stop a secret from being sent back to the caller in a response?
- **Also asked as:** secret token sent in response; SECRET_TOKEN exposed; key returned to client in res.json
- **Answer:** A response that includes a server-side key hands it to every client that calls the endpoint, so remove the secret from the response and send only what the client needs; if the client must prove something later, issue it a separate short-lived token, and revoke the key if the endpoint was ever reachable.
- **Problem:** A response that includes a server-side key hands it to every client that calls the endpoint.
- **Symptoms:** `res.json({ tokenUsed: SECRET_TOKEN, ... })`; the key is visible in the browser's network tab.
- **Steps:**
  1. Remove the secret from the response.
  2. Send only what the client needs; if the client must prove something later, issue it a separate short-lived token.
  3. Revoke the key if the endpoint was ever reachable.
- **Verify:** The response body no longer contains the key.
- **Why it works:** Anything in a response is public to its receiver.
- **How we know:** Tested: recognised by the code check in the build workspace only (automated tests), not yet on a phone.
- **Open:** The card says the key is visible in the browser's network tab, but does not say how to confirm the key is gone beyond checking the response body. The card notes the fix was recognised by the code check in the build workspace only, not yet on a phone.
- **Tested:** recognised by the code check in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.9 Cybersecurity (defense-first, authorized offense)
