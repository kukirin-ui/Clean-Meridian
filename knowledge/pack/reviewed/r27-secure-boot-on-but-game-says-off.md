# R27. Secure Boot is on in Windows, but a game (Siege) says it is off
- **Problem:** `Confirm-SecureBootUEFI` returns `True`, yet Rainbow Six Siege / Ubisoft still complains Secure Boot is off.
- **Symptoms:** Game launcher blocks launch; Windows already reports Secure Boot enabled.
- **Steps:**
  1. In admin PowerShell: `Confirm-SecureBootUEFI` — expect `True`.
  2. In BIOS: Secure Boot Mode = **Standard**, restore factory keys, CSM/Legacy **off**, TPM on.
  3. Save, then do a **full shutdown** (not restart) and power on.
  4. Launch the game through Ubisoft Connect; verify game files if it still fails.
- **Why it works:** Some boards leave Secure Boot in Custom mode or with incomplete keys so Windows is happy but anti-cheat still fails the check. A cold boot clears half-applied firmware state.
- **Verify:** Game launches without the Secure Boot error.
- **Sources:** Microsoft `Confirm-SecureBootUEFI`; board Secure Boot docs; Ubisoft Secure Boot FAQ.
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2110716854352118206 ; https://x.com/termuxSolutions/status/2110714712967053672
- **Branch:** 5.6 Termux and Android Linux
