# T17. Termux cannot see Download or /sdcard (storage not set up)
- **Question:** How do I fix Termux cannot see Download or /sdcard (storage not set up)?
- **Also asked as:** Termux permission denied /sdcard; termux-setup-storage not working; ~/storage does not exist Termux
- **Answer:** Run `termux-setup-storage` and allow the storage permission Android asks for; if the dialog does not appear, grant Files and media (or Storage) permission in Android Settings > Apps > Termux > Permissions, then run `termux-setup-storage` again. This creates the `~/storage` links to the shared folders, so use `~/storage/shared` (internal storage) and `~/storage/downloads` (Download).
- **Problem:** Termux cannot list or read files in the phone's shared storage. Symptoms: `ls: cannot open directory '/sdcard': Permission denied`; `~/storage` does not exist; `~/storage/downloads` is empty although Download has files.
- **Symptoms:** `ls: cannot open directory '/sdcard': Permission denied`; `~/storage` does not exist; `~/storage/downloads` is empty although Download has files.
- **Steps:**
  1. Run `termux-setup-storage` and allow the storage permission Android asks for.
  2. If the dialog does not appear: Android Settings > Apps > Termux > Permissions > Files and media (or Storage) > Allow, then run `termux-setup-storage` again.
  3. Use `~/storage/shared` (internal storage) and `~/storage/downloads` (Download).
  4. To run a script from there, copy it to `~` first (card T11: shared storage is noexec).
- **Verify:** `ls ~/storage/downloads` lists the files you see in Download.
- **Why it works:** `termux-setup-storage` asks for the storage permission and creates the `~/storage` links to the shared folders.
- **How we know:** Not recorded in the card.
- **Sources:** Termux wiki, "Internal and external storage" (termux-setup-storage).
- **Fixed by:** Meridian Family knowledge pack (draft)
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
