# How to set up an SSH server in Termux
- **Question:** How do I set up an SSH server in Termux to connect from my computer over Wi-Fi?
- **Also asked as:** how to install openssh in termux; how to connect to termux via ssh; sshd port 8022 termux
- **Answer:** Install OpenSSH with `pkg install openssh`, then set a password with `passwd` or add your PC's public key to `~/.ssh/authorized_keys` (`chmod 600 ~/.ssh/authorized_keys`). Find your Termux username with `whoami` and your Wi-Fi IP with `ip addr` (under `wlan0`), then start the daemon with `sshd`; it listens on port `8022` instead of `22`. From your computer on the same LAN, connect with `ssh -p 8022 USERNAME@PHONE_IP`, and run `pkill sshd` on the phone when done.
- **Problem:** You want to log into Termux remotely from a computer on your trusted local Wi-Fi network using SSH (Secure Shell).
- **Steps:**
  1. Install OpenSSH: `pkg install openssh`.
  2. Set a strong login password with `passwd`, or append your PC's public key to `~/.ssh/authorized_keys` (`chmod 600 ~/.ssh/authorized_keys`).
  3. Find your Termux username with `whoami` and your Wi-Fi IP address with `ip addr` (look under `wlan0`).
  4. Start the SSH daemon: `sshd` (it listens on port `8022` instead of `22`).
  5. From your computer on the same LAN, connect with `ssh -p 8022 USERNAME@PHONE_IP`, and run `pkill sshd` on the phone when done.
- **Verify:** Your computer's terminal displays the Termux shell prompt.
- **Why it works:** Unprivileged Android apps cannot bind to ports below `1024`, so Termux configures `sshd` to use port `8022` by default.
- **How we know:** Not recorded in the card.
- **Open:** The card says to run `pkill sshd` on the phone when done, but does not say how to stop it before reconnecting or whether it is needed. The card does not mention that unprivileged Android apps cannot bind to ports below 1024, which is why port 8022 is used; this is stated in Why but not in the steps.
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Stop when:** Your computer's terminal displays the Termux shell prompt.
- **Common mistakes:** Forgetting `-p 8022`, leaving `sshd` running on untrusted public Wi-Fi, or failing to set a password or SSH key before connecting.
- **Sources:** Termux Wiki, "Remote Access", https://wiki.termux.com/wiki/Remote_Access, 2026; OpenSSH Manual, `sshd(8)`, https://man.openbsd.org/sshd.8, 2026.
- **As of:** 2026-11
- **Source check:** partly checked on 2026-11-15: 1 of 2 links opened; the rest block automated browsers
