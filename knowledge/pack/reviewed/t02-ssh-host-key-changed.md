# T02. ssh: REMOTE HOST IDENTIFICATION HAS CHANGED
- **Question:** How do I fix `ssh: REMOTE HOST IDENTIFICATION HAS CHANGED` / `Host key verification failed`?
- **Also asked as:** ssh: REMOTE HOST IDENTIFICATION HAS CHANGED; Host key verification failed; ssh-keygen -R HOST old host key
- **Answer:** The server's host key changed (reinstall or IP now belongs to another machine), so ssh refuses the old key in ~/.ssh/known_hosts. Remove the old key for that host with `ssh-keygen -R HOST` (using the same name or IP you typed), then connect again and accept the new fingerprint.
- **Problem:** `ssh user@host` refuses to connect after the server was reinstalled or its IP now belongs to another machine.
- **Symptoms:** `WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!` then `Host key verification failed.`
- **Steps:**
  1. Make sure the change is expected (you reinstalled the server or the address moved). If not, stop: it can be an attack.
  2. Remove the old key for that host only: `ssh-keygen -R HOST` (use the same name or IP you typed).
  3. Connect again and compare the new fingerprint with the one the server shows (`ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub` on the server).
- **Verify:** `ssh user@host` asks to accept the new fingerprint once, then logs in.
- **Why it works:** ssh stores one key per host in ~/.ssh/known_hosts and refuses a different one.
- **How we know:** Not recorded in the card.
- **Sources:** OpenSSH ssh-keygen(1) `-R`; Parallel auto-fix rule.
- **Fixed by:** Meridian Family 2.4.3 (from Parallel's fix rules)
- **Used:** UNFILLED
- **Branch:** 5.5 Windows configuration and administration
