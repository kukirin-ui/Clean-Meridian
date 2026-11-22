# K11. JavaScript: "Cannot read properties of null" after a lookup
- **Question:** How do I fix `TypeError: Cannot read properties of null (reading 'profile')` after a lookup like `await db.findUser(id)`?
- **Also asked as:** TypeError: Cannot read properties of null (reading 'profile'); null check before accessing user.profile; db.findUser returns null and then user.profile throws
- **Answer:** A lookup such as `await db.findUser(id)` can return null when nothing is found, and reading a property of that null result throws `TypeError: Cannot read properties of null (reading 'profile')`. Guard the result with `if (!user) continue;` (or return an error), and use optional chaining for optional parts: `user?.profile?.preferences?.theme`.
- **Problem:** A lookup such as `await db.findUser(id)` can find nothing. Reading a property of that result throws.
- **Symptoms:** `TypeError: Cannot read properties of null (reading 'profile')`.
- **Steps:**
  1. Check first: `if (!user) continue;` (or return an error).
  2. For optional parts use optional chaining: `user?.profile?.preferences?.theme`.
- **Verify:** Run with an id that does not exist: no exception.
- **Why it works:** Only an existing object has properties.
- **How we know:** Tested: recognised by the code check in the build workspace only (automated tests), not yet on a phone. Sources: Meridian Family build sessions, October to November 2026.
- **Open:** The card says the issue was recognised only by the code check in the build workspace (automated tests), not yet on a phone, so phone behaviour is not confirmed by the card. The card does not say what to do when the id exists but the property is missing; optional chaining only covers that case, and the null guard covers the missing-object case.
- **Tested:** recognised by the code check in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.1 Computer and information sciences
