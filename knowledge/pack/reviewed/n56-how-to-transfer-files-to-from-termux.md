# How to transfer files to/from Termux
- **Question:** How do I transfer files to/from Termux on Android?
- **Also asked as:** how to copy files to Android Downloads from Termux; how to send a file from Termux to another Android app; how to transfer files from Termux to a PC over Wi-Fi
- **Answer:** Use `termux-setup-storage` once and grant storage permission, then copy with `cp file.txt ~/storage/downloads/` for Android Downloads. For another Android app, install `pkg install termux-api` plus the companion Termux:API app, then run `termux-share file.txt`. For Wi-Fi transfer to a PC, install `pkg install openssh`, start `sshd`, and run `scp -P 8022 file.txt user@PHONE_IP:~/` from the PC.
- **Problem:** You want to move files between Termux's private home directory, Android's shared storage, or another computer.
- **Steps:**
  1. Run `termux-setup-storage` once, grant storage permission, then copy with `cp file.txt ~/storage/downloads/`.
  2. Install both the `termux-api` package (`pkg install termux-api`) and the companion Termux:API Android app, then run `termux-share file.txt`.
  3. Install `openssh` (`pkg install openssh`), start `sshd`, and run `scp -P 8022 file.txt user@PHONE_IP:~/` from the PC.
- **Verify:** The copied file appears in the destination folder with its expected size.
- **Why it works:** `termux-setup-storage` links Android's shared storage into `~/storage/`, while `termux-share` uses Android's share sheet via the Termux:API bridge.
- **How we know:** Not recorded in the card.
- **Open:** The card says the Termux:API companion app must come from the same release source as the package, but does not say how to verify that; running `termux-share` without it can hang. The card gives no confirmation that port 8022 is the default sshd port on the phone, only that `sshd` is started and scp uses `-P 8022`.
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Stop when:** The copied file appears in the destination folder with its expected size.
- **Common mistakes:** Running `termux-share` without installing the companion Termux:API app from the same release source, causing the command to hang.
- **Sources:** Termux Wiki, "Termux-share", https://wiki.termux.com/wiki/Termux-share, 2026; Termux Wiki, "Termux:API", https://wiki.termux.com/wiki/Termux:API, 2026.
- **As of:** 2026-11
- **Source check:** not confirmed: the site blocks automated browsers, so the link could not be opened on 2026-11-15 (not known to be dead)
