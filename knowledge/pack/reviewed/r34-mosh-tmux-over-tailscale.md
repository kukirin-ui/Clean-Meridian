# R34. Rock-solid phone→home shell: mosh + tmux over Tailscale
- **Question:** How do I keep a phone-to-home shell rock-solid over Tailscale so SSH doesn't drop when the phone switches networks or sleeps?
- **Also asked as:** mosh over tailscale not working; tmux session lost after airplane mode; phone to home NAS connection drops when switching networks
- **Answer:** Plain SSH from Termux over Tailscale drops when Wi-Fi ↔ mobile switches or the phone sleeps. Use mosh plus tmux: install `tmux` and `mosh` server on each home server, install `mosh` on the phone with `pkg install mosh`, and connect with `mosh user@magicdns-name` (survives roaming/sleep better than SSH). Add `~/.ssh/config` Host aliases per box so it is just `mosh nas` / `mosh gpu`.
- **Problem:** Plain SSH from Termux over Tailscale drops when Wi-Fi ↔ mobile switches or the phone sleeps.
- **Symptoms:** Frozen SSH sessions after network change; lost in-progress work on NAS/home PCs.
- **Steps:**
  1. Put phone and home machines on the same Tailscale tailnet.
  2. On each server: install `tmux` (and `mosh` server). Use tmux so sessions survive disconnects.
  3. On the phone: `pkg install mosh` and connect with `mosh user@magicdns-name` (survives roaming/sleep better than SSH).
  4. Add `~/.ssh/config` Host aliases per box so it's just `mosh nas` / `mosh gpu`.
- **Verify:** Toggle airplane mode briefly — mosh reconnects; `tmux ls` still shows your session.
- **Why it works:** mosh uses UDP roaming; tmux keeps processes alive server-side; Tailscale gives stable names without port forwards.
- **How we know:** Fixed by: termuxSolutions (X Presence); Used: https://x.com/termuxSolutions/status/2109918465830142398
- **Sources:** mosh.org; Tailscale MagicDNS docs; tmux man page
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2109918465830142398
- **Branch:** 5.6 Termux and Android Linux
