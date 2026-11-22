# M33. The signing key must never be in the repository or in a download
- **Question:** How do I keep my Android signing key out of the repository and out of any download or chat?
- **Also asked as:** git ls-files | grep -iE "\.(jks|keystore|p12)$"; signing key in repository; keystore password leaked in git commit
- **Answer:** A keystore or its password inside a repository, release zip or chat can be copied by anyone who sees it, so whoever has the key can publish updates Android accepts as yours. If a key was ever published, treat it as lost, make a new key and stop using the old one, then build unsigned in CI and sign only on your own phone typing the password each time, and add `*.jks`, `*.keystore` and `*.p12` to `.gitignore`.
- **Problem:** A keystore or its password inside a repository, a release zip or a chat can be copied by anyone who sees it. Whoever has the key can publish updates that Android accepts as yours.
- **Symptoms:** A `.jks` or `.keystore` file in `git ls-files`; a password in a script, a workflow or a commit message.
- **Steps:**
  1. Search: `git ls-files | grep -iE "\.(jks|keystore|p12)$"` and `git log --all --oneline -- "*.jks" "*.keystore"`.
  2. If a key was ever published, treat it as lost: make a new key and stop using the old one. Removing the file later does not undo the leak.
  3. Build unsigned in CI; sign only on your own phone, typing the password each time.
  4. Add `*.jks`, `*.keystore` and `*.p12` to `.gitignore`.
- **Verify:** `git ls-files | grep -ciE "\.(jks|keystore|p12)$"` prints 0, and the CI artifact is named unsigned.
- **Why it works:** A signature proves who published an app. It is only proof while one person holds the key.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (.gitignore; tools/sign-all.sh) on 2026-11-22. Not run on a phone for this check.
- **Tested:** practice in use on a Galaxy S26, Termux, November 2026 since October 2026
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
