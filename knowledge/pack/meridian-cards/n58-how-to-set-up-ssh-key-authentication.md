# How to set up SSH key authentication
- **Kind:** method
- **Branch:** 5.8 Cybersecurity and privacy
- **Problem:** You want to connect to a Linux server or Git host using an Ed25519 SSH key pair instead of typing passwords.
- **Steps:**
  1. Generate a modern Ed25519 key pair on your client device: `ssh-keygen -t ed25519 -C "your-device-label"`.
  2. Press Enter to accept the default path (`~/.ssh/id_ed25519`) and enter a strong passphrase to encrypt your private key on disk.
  3. Copy your public key (`~/.ssh/id_ed25519.pub`) to the remote server using `ssh-copy-id user@server-ip` (or paste the `.pub` contents into `~/.ssh/authorized_keys` on the server).
  4. Test signing in with `ssh user@server-ip` and verify that it prompts for your key passphrase rather than the remote account password.
- **Why it works:** The server verifies possession of your private key using asymmetric cryptography without your private key ever leaving your local machine.
- **Stop when:** `ssh user@server-ip` logs you in using the key pair.
- **Common mistakes:** Sharing or uploading the private key (`id_ed25519`) instead of the public key (`id_ed25519.pub`), or leaving `~/.ssh/authorized_keys` world-writable (`chmod 600` is required).
- **Sources:** OpenBSD Manual Pages, `ssh-keygen(1)`, https://man.openbsd.org/ssh-keygen.1, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
- **Area:** reference
