# How to access phone storage from Termux
- **Question:** How do I access phone storage from Termux to copy files between Termux and my phone's Downloads, Documents, or Pictures folders?
- **Also asked as:** how to access phone storage from termux; copy files between termux and android phone; termux-setup-storage permission denied
- **Answer:** Run `termux-setup-storage` in Termux and allow the Android permission prompt; then use `ls ~/storage` to confirm the lowercase shortcuts (`downloads`, `dcim`, `documents`, `pictures`, `music`, `shared`) and copy files with `cp`, e.g. `cp ~/storage/downloads/notes.txt ~/` or `cp ~/output.txt ~/storage/downloads/`. Note that `~/storage/downloads` is a symbolic link to `/storage/emulated/0/Download`, so all symlinks under `~/storage/` are lowercase — typing `~/storage/Downloads` with a capital `D` will fail.
- **Problem:** You want to read, copy, or save files between Termux and your phone's shared Downloads, Documents, or Pictures folders; `ls ~/storage/downloads` may show `Permission denied`.
- **Steps:**
  1. Run `termux-setup-storage` in Termux and tap Allow on the Android permission prompt (if already granted, skip to step 2).
  2. List available shared shortcuts with `ls ~/storage` (`downloads`, `dcim`, `documents`, `pictures`, `music`, `shared`).
  3. Copy a file from phone Downloads into Termux home: `cp ~/storage/downloads/notes.txt ~/`.
  4. Copy a file from Termux back to phone Downloads: `cp ~/output.txt ~/storage/downloads/`.
- **Verify:** `ls ~/storage/downloads` lists your phone's downloaded files without `Permission denied`.
- **Why it works:** `~/storage/downloads` is a symbolic link pointing to `/storage/emulated/0/Download`, letting standard POSIX commands (`cp`, `mv`, `ls`) access user media folders.
- **How we know:** Not recorded in the card.
- **Open:** The card says the source site blocks automated browsers and could not be opened on 2026-11-15, so the link is not confirmed.
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Stop when:** `ls ~/storage/downloads` lists your phone's downloaded files without `Permission denied`.
- **Common mistakes:** Typing `~/storage/Downloads` with a capital `D`—Termux symlinks under `~/storage/` are all lowercase (`downloads`).
- **Sources:** Termux Wiki, "Termux-setup-storage", https://wiki.termux.com/wiki/Termux-setup-storage, 2026.
- **As of:** 2026-11
- **Source check:** not confirmed: the site blocks automated browsers, so the link could not be opened on 2026-11-15 (not known to be dead)
