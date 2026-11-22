# K03. A key or password is written into the code
- **Problem:** A secret in a source file is in every copy of the file: the repository, its history, backups, screenshots.
- **Symptoms:** A line that gives a quoted value to a name such as SECRET_TOKEN, API_KEY or PASSWORD.
- **Steps:**
  1. Revoke that key at the provider and create a new one. A key that was in a file is no longer secret.
  2. Read it from the environment: `process.env.SECRET_TOKEN`, `os.environ["SECRET_TOKEN"]`.
  3. Keep the value in a file that is not committed (`.env`, listed in `.gitignore`), or in the provider's secret store.
- **Why it works:** Code is shared and copied; the environment of one machine is not.
- **Verify:** `git grep -nE "sk_live_|api[_-]?key *= *[\"']"` finds nothing.
- **Tested:** recognised by the code check in the build workspace only (automated tests), not yet on a phone
- **Sources:** OWASP: Secrets Management Cheat Sheet
- **Branch:** 5.9 Cybersecurity (defense-first, authorized offense)
