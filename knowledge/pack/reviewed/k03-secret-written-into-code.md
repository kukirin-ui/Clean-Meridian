# K03. A key or password is written into the code
- **Question:** How do I fix a secret (key or password) written into the code?
- **Also asked as:** secret in source file; hardcoded API key; password committed to git
- **Answer:** A secret in a source file is in every copy of the file: the repository, its history, backups, screenshots. Revoke that key at the provider and create a new one, then read it from the environment with `process.env.SECRET_TOKEN` or `os.environ["SECRET_TOKEN"]`, keeping the value in a file that is not committed (`.env`, listed in `.gitignore`) or in the provider's secret store.
- **Problem:** A secret in a source file is in every copy of the file: the repository, its history, backups, screenshots.
- **Symptoms:** A line that gives a quoted value to a name such as SECRET_TOKEN, API_KEY or PASSWORD.
- **Steps:**
  1. Revoke that key at the provider and create a new one. A key that was in a file is no longer secret.
  2. Read it from the environment: `process.env.SECRET_TOKEN`, `os.environ["SECRET_TOKEN"]`.
  3. Keep the value in a file that is not committed (`.env`, listed in `.gitignore`), or in the provider's secret store.
- **Verify:** `git grep -nE "sk_live_|api[_-]?key *= *["']"` finds nothing.
- **Why it works:** Code is shared and copied; the environment of one machine is not.
- **How we know:** Tested: recognised by the code check in the build workspace only (automated tests), not yet on a phone. Sources: OWASP: Secrets Management Cheat Sheet.
- **Open:** The card says the code check in the build workspace only (automated tests) recognised it, not yet on a phone, so phone-specific detection is unverified.
- **Tested:** recognised by the code check in the build workspace only (automated tests), not yet on a phone
- **Sources:** OWASP: Secrets Management Cheat Sheet
- **Branch:** 5.9 Cybersecurity (defense-first, authorized offense)
