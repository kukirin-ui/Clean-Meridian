# R27. Secure Boot is on in Windows, but a game (Siege) says it is off
- **Question:** Secure Boot is on in Windows, but a game (Siege) says it is off?
- **Also asked as:** Secure Boot is on in Windows but Rainbow Six Siege says it's off; Ubisoft Connect Secure Boot error while Confirm-SecureBootUEFI returns True; game blocks launch Secure Boot check Windows reports enabled
- **Answer:** Windows can report Secure Boot as enabled while the game's anti-cheat still sees it as off, usually because the board is in Custom Secure Boot mode or has incomplete keys. Set Secure Boot Mode to Standard, restore factory keys, turn CSM/Legacy off, keep TPM on, save, then do a full shutdown (not a restart) and power on before launching through Ubisoft Connect.
- **Problem:** Confirm-SecureBootUEFI returns True, yet Rainbow Six Siege / Ubisoft still complains Secure Boot is off.
- **Symptoms:** Game launcher blocks launch; Windows already reports Secure Boot enabled.
- **Steps:**
  1. In admin PowerShell: `Confirm-SecureBootUEFI` — expect `True`.
  2. In BIOS: Secure Boot Mode = **Standard**, restore factory keys, CSM/Legacy **off**, TPM on.
  3. Save, then do a **full shutdown** (not restart) and power on.
  4. Launch the game through Ubisoft Connect; verify game files if it still fails.
- **Verify:** Game launches without the Secure Boot error.
- **Why it works:** Some boards leave Secure Boot in Custom mode or with incomplete keys so Windows is happy but anti-cheat still fails the check. A cold boot clears half-applied firmware state.
- **How we know:** Fixed by termuxSolutions (X Presence); Used: https://x.com/termuxSolutions/status/2110716854352118206 ; https://x.com/termuxSolutions/status/2110714712967053672
- **Open:** The card does not say which BIOS board or firmware version is affected, so the exact menu names may differ. The card does not state whether restoring factory keys requires a specific key set or vendor tool.
- **Sources:** Microsoft `Confirm-SecureBootUEFI`; board Secure Boot docs; Ubisoft Secure Boot FAQ.
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2110716854352118206 ; https://x.com/termuxSolutions/status/2110714712967053672
- **Branch:** 5.6 Termux and Android Linux
