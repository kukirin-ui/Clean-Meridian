# K11. JavaScript: "Cannot read properties of null" after a lookup
- **Problem:** A lookup such as `await db.findUser(id)` can find nothing. Reading a property of that result throws.
- **Symptoms:** `TypeError: Cannot read properties of null (reading 'profile')`.
- **Steps:**
  1. Check first: `if (!user) continue;` (or return an error).
  2. For optional parts use optional chaining: `user?.profile?.preferences?.theme`.
- **Why it works:** Only an existing object has properties.
- **Verify:** Run with an id that does not exist: no exception.
- **Tested:** recognised by the code check in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.1 Computer and information sciences
