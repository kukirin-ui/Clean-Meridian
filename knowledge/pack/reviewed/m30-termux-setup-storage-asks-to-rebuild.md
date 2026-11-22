# M30. termux-setup-storage asks to rebuild ~/storage
- **Question:** Why does termux-setup-storage ask to rebuild ~/storage even though shared storage is already linked?
- **Also asked as:** termux-setup-storage asks to rebuild ~/storage; It appears that directory '~/storage' already exists. This script is going to rebuild its structure from scratch; ~/storage already exists rebuild prompt Termux
- **Answer:** Storage is already linked, so rerunning `termux-setup-storage` is unnecessary and hangs because the script stops for confirmation. First check `ls ~/storage/shared`; if it lists your files, nothing needs to run. Only if that fails, run `termux-setup-storage` and allow the Android prompt.
- **Problem:** Shared storage is already linked. Run again, `termux-setup-storage` asks whether to rebuild the folder and waits for an answer.
- **Symptoms:** `It appears that directory '~/storage' already exists. This script is going to rebuild its structure from scratch` and then nothing.
- **Steps:**
  1. Check first: `ls ~/storage/shared`. If it lists your files, storage is linked and nothing needs to run.
  2. Only if that fails: `termux-setup-storage` and allow the Android prompt.
  3. In a script: `[ -d ~/storage/shared ] || termux-setup-storage`.
- **Verify:** `ls ~/storage/shared` lists the phone's shared folders.
- **Why it works:** The script is safe to repeat but it stops for confirmation, which hangs anything that cannot answer.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (Termux termux-setup-storage behaviour) on 2026-11-22. Not run on a phone for this check.
- **Open:** The card says the guard is tested in the build workspace only (automated tests), not yet on a phone, so the `ls ~/storage/shared` check has not been confirmed on a real device.
- **Tested:** seen on a Galaxy S26, Termux, November 2026; the guard is tested in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
