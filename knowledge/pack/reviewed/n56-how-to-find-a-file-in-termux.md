# How to find a file in Termux
- **Question:** How to find a file in Termux?
- **Also asked as:** find file in termux; search for a file in termux by name; locate file termux android
- **Answer:** Use `find` from Termux to search by name or extension: `find ~ -iname "*notes*.txt"` for your home directory and `find ~/storage/downloads -iname "*.pdf"` for phone downloads. For faster searching that ignores `.git` folders automatically, install `fd` with `pkg install fd` and run `fd notes ~`. To search for text inside files rather than filenames, run `grep -rn "search text" ~/`.
- **Problem:** You want to search for a file by name or extension inside Termux or phone storage.
- **Steps:**
  1. Search inside your Termux home directory by exact or wildcard name: `find ~ -iname "*notes*.txt"` (`-iname` ignores uppercase/lowercase differences).
  2. Search inside shared phone downloads: `find ~/storage/downloads -iname "*.pdf"`.
  3. To search faster and ignore `.git` folders automatically, install `fd` (`pkg install fd`) and run `fd notes ~`.
  4. To search for text *inside* files rather than filenames, run `grep -rn "search text" ~/`.
- **Verify:** The matching file path prints to the terminal.
- **Why it works:** `find` traverses directory trees starting at the given path and prints every matching path without needing system-wide root permissions.
- **How we know:** Not recorded in the card.
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Stop when:** The matching file path prints to the terminal.
- **Common mistakes:** Running `find / -name file` from the Android root `/`, which floods the screen with `Permission denied` errors on protected system folders.
- **Sources:** Linux man-pages, `find(1)`, https://man7.org/linux/man-pages/man1/find.1.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
