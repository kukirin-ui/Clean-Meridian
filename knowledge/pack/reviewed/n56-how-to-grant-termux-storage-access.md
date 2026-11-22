# How to grant Termux storage access
- **Question:** How do I grant Termux storage access?
- **Also asked as:** how to let Termux access Downloads and Documents; Termux permission denied storage; termux-setup-storage not working
- **Answer:** Run `termux-setup-storage` in Termux and allow the Android permission dialog for photos, media, and files. If the dialog never appears because you previously denied it, go to Android Settings > Apps > Termux > Permissions and allow Files and media (or All files access on Android 11 and newer).
- **Problem:** You need to enable Android's shared storage permission so Termux can read and write folders like Downloads and Documents.
- **Steps:**
  1. Open Termux and run `termux-setup-storage`.
  2. Tap Allow when Android displays the permission dialog for photos, media, and files.
  3. If you previously denied the prompt and no dialog appears, open Android Settings, tap Apps, select Termux, tap Permissions, and allow Files and media (or All files access on Android 11 and newer).
  4. Verify that symlinks were created by running `ls -la ~/storage`.
- **Verify:** `~/storage/` contains links such as `downloads`, `dcim`, and `shared` and `ls ~/storage/downloads` succeeds without `Permission denied`.
- **Why it works:** `termux-setup-storage` triggers Android's runtime storage permission request and generates symbolic links inside `~/storage/` pointing to `/storage/emulated/0/` subfolders.
- **How we know:** Not recorded in the card.
- **Open:** The card notes the source could not be opened on 2026-11-15, so the wiki link is unverified.
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Stop when:** `~/storage/` contains links such as `downloads`, `dcim`, and `shared` and `ls ~/storage/downloads` succeeds without `Permission denied`.
- **Common mistakes:** Running `termux-setup-storage` multiple times after denying permission instead of enabling it in Android App Settings.
- **Sources:** Termux Wiki, "Termux-setup-storage", https://wiki.termux.com/wiki/Termux-setup-storage, 2026.
- **As of:** 2026-11
- **Source check:** not confirmed: the site blocks automated browsers, so the link could not be opened on 2026-11-15 (not known to be dead)
