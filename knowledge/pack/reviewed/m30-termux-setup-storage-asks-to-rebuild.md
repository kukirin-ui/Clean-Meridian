# M30. termux-setup-storage asks to rebuild ~/storage
- **Problem:** Shared storage is already linked. Run again, `termux-setup-storage` asks whether to rebuild the folder and waits for an answer.
- **Symptoms:** `It appears that directory '~/storage' already exists. This script is going to rebuild its structure from scratch` and then nothing.
- **Steps:**
  1. Check first: `ls ~/storage/shared`. If it lists your files, storage is linked and nothing needs to run.
  2. Only if that fails: `termux-setup-storage` and allow the Android prompt.
  3. In a script: `[ -d ~/storage/shared ] || termux-setup-storage`.
- **Why it works:** The script is safe to repeat but it stops for confirmation, which hangs anything that cannot answer.
- **Verify:** `ls ~/storage/shared` lists the phone's shared folders.
- **Tested:** seen on a Galaxy S26, Termux, November 2026; the guard is tested in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
