# T22. ssh: Permission denied (publickey)
- **Question:** How do I fix ssh: Permission denied (publickey) in Termux?
- **Also asked as:** Permission denied (publickey) on Termux ssh; git@github.com Permission denied (publickey); ssh -v USER@HOST Offering public key
- **Answer:** SSH is refused before any password prompt because the server only accepts keys listed in authorized_keys and sshd ignores that file when its permissions are too open. Generate a key with `ssh-keygen -t ed25519`, put the public key (`~/.ssh/id_ed25519.pub`) on the server in `~/.ssh/authorized_keys` (or in the Git host's SSH keys page), and set `chmod 700 ~/.ssh; chmod 600 ~/.ssh/authorized_keys` on the server side; for Termux's own sshd use `ssh -p 8022 PHONE_IP`.
- **Problem:** SSH from Termux (or to Termux) is refused before any password prompt.
- **Symptoms:** `Permission denied (publickey).`; `git@github.com: Permission denied (publickey)`.
- **Steps:**
  1. See which keys are offered: `ssh -v USER@HOST` (look for "Offering public key").
  2. No key yet: `ssh-keygen -t ed25519` (press Enter for the default file).
  3. Put the public key (`~/.ssh/id_ed25519.pub`, never the private one) on the server in `~/.ssh/authorized_keys`, or in the Git host's SSH keys page.
  4. Into Termux's own sshd: the user name does not matter, the port is 8022: `ssh -p 8022 PHONE_IP`.
  5. Permissions: `chmod 700 ~/.ssh; chmod 600 ~/.ssh/authorized_keys` on the server side.
- **Verify:** `ssh -v` shows "Authenticated" and opens a shell (GitHub: `ssh -T git@github.com` greets you by name).
- **Why it works:** The server accepts only keys listed in authorized_keys, and sshd ignores that file when its permissions are too open.
- **How we know:** Not recorded in the card.
- **Sources:** OpenSSH ssh(1), sshd(8), ssh-keygen(1); Termux wiki "Remote Access" (sshd on port 8022).
- **Fixed by:** Meridian Family knowledge pack (draft)
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
