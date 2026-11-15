# How to transfer files to/from Termux
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Problem:** You want to move files between Termux's private home directory, Android's shared storage, or another computer.
- **Steps:**
  1. To exchange files with Android Downloads: run `termux-setup-storage` once, grant storage permission, then copy with `cp file.txt ~/storage/downloads/`.
  2. To send a file directly to another Android app: install both the `termux-api` package (`pkg install termux-api`) and the companion Termux:API Android app, then run `termux-share file.txt`.
  3. To transfer files over Wi-Fi to a PC: install `openssh` (`pkg install openssh`), start `sshd`, and run `scp -P 8022 file.txt user@PHONE_IP:~/` from the PC.
- **Why it works:** `termux-setup-storage` links Android's shared storage into `~/storage/`, while `termux-share` uses Android's share sheet via the Termux:API bridge.
- **Stop when:** The copied file appears in the destination folder with its expected size.
- **Common mistakes:** Running `termux-share` without installing the companion Termux:API app from the same release source, causing the command to hang.
- **Sources:** Termux Wiki, "Termux-share", https://wiki.termux.com/wiki/Termux-share, 2026; Termux Wiki, "Termux:API", https://wiki.termux.com/wiki/Termux:API, 2026.
- **As of:** 2026-11
- **Source check:** not confirmed: the site blocks automated browsers, so the link could not be opened on 2026-11-15 (not known to be dead)
- **Area:** termux
