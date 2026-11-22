# K18. Adding one function to a decompiled app
- **Problem:** An app kept as decompiled smali has no compiler check. A hand-written smali method with one mistake breaks the whole build, and only the build shows it.
- **Symptoms:** A feature needs something the app's bridge does not offer.
- **Steps:**
  1. Look first for an existing bridge method that already does it: `grep -n "^.method public" Bridge.smali`.
  2. Use that method from the web side.
  3. If none exists, add the function in the part that is built from source, not in smali.
- **Why it works:** Reusing what is compiled and tested costs nothing; untested smali cannot be checked without a full build.
- **Verify:** The bridge check (`python3 tests/bridgecheck.py`) passes and the feature works.
- **Tested:** done in the build workspace only (automated tests), not yet on a phone (links from NullCloud use its existing openUrl)
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.3 Full-stack application engineering
