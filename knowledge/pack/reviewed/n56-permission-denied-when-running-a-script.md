# Permission denied when running a script
- **Question:** Why does ./script.sh give Permission denied in Termux and how do I fix it?
- **Also asked as:** Permission denied when running a script in Termux; ./script.sh permission denied; chmod +x not working on ~/storage/ script
- **Answer:** Running `./script.sh` in Termux fails with `Permission denied` when the script lives on shared storage such as `~/storage/` or `/sdcard`, because Android mounts `/sdcard` with the `noexec` flag, which blocks execution regardless of `chmod`. Copy the script into your Termux home directory with `cp script.sh ~/` and `cd ~`, then grant execute permission with `chmod +x script.sh`, verify the shebang with `head -n 1 script.sh` (it should be `#!/data/data/com.termux/files/usr/bin/bash` or `#!/usr/bin/env bash`), and run `./script.sh`.
- **Problem:** Running `./script.sh` in Termux fails with `Permission denied`.
- **Symptoms:** Permission denied when running `./script.sh` in Termux.
- **Steps:**
  1. Check the script's location with `pwd`; if it is inside `~/storage/` or `/sdcard`, copy it into your Termux home directory: `cp script.sh ~/` and `cd ~`.
  2. Inspect file permissions with `ls -l script.sh`.
  3. Grant execute permission to the owner: `chmod +x script.sh`.
  4. Check the first line (shebang) with `head -n 1 script.sh` to ensure it uses `#!/data/data/com.termux/files/usr/bin/bash` or `#!/usr/bin/env bash`, then run `./script.sh`.
  5. Stop when: `./script.sh` executes without a permission error.
- **Verify:** `./script.sh` executes without a permission error.
- **Why it works:** Android mounts shared storage (`/sdcard`) with the `noexec` flag, blocking direct binary or script execution regardless of `chmod`. Moving the file to `$HOME` on internal app storage allows the execute bit to work.
- **How we know:** Not recorded in the card.
- **Open:** The card notes that `chmod +x` on a file inside `~/storage/downloads/` does not change permissions on Android's virtual filesystem, so the fix is to move the script to `$HOME` rather than relying on `chmod` alone.
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Stop when:** `./script.sh` executes without a permission error.
- **Common mistakes:** Running `chmod +x` on a file inside `~/storage/downloads/` and wondering why permissions do not change on Android's virtual filesystem.
- **Sources:** Termux Wiki, "Internal and external storage", https://wiki.termux.com/wiki/Internal_and_external_storage, 2026; Linux man-pages, `chmod(1)`, https://man7.org/linux/man-pages/man1/chmod.1.html, 2026.
- **As of:** 2026-11
- **Source check:** partly checked on 2026-11-15: 1 of 2 links opened; the rest block automated browsers
