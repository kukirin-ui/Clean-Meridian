# What SFC and DISM do
- **Question:** What do DISM and SFC do and in what order should I run them to repair corrupted Windows system files?
- **Also asked as:** DISM vs SFC order; sfc /scannow fails; DISM /Online /Cleanup-Image /RestoreHealth not working
- **Answer:** Run `DISM /Online /Cleanup-Image /RestoreHealth` first to repair the local component store (WinSxS), then run `sfc /scannow` to restore the active system files. Both need an elevated Administrator Command Prompt or PowerShell and an active internet connection for Windows Update to fetch clean files.
- **Problem:** What the Windows DISM and SFC command-line tools do and in which order to run them to repair corrupted system files.
- **Steps:**
  1. Open an elevated (Administrator) Command Prompt or PowerShell window.
  2. Run `DISM /Online /Cleanup-Image /RestoreHealth` and wait for 100% completion.
  3. Run `sfc /scannow`.
- **Verify:** Which command repairs the local backup component store before `sfc /scannow` runs? (`DISM /Online /Cleanup-Image /RestoreHealth`)
- **Why it works:** DISM checks and repairs the Windows component store (WinSxS), which holds the clean backup copies of operating system files; SFC scans protected Windows system files and replaces damaged ones using that component store, so the backup store must be healthy first.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.5 Windows configuration and administration
- **Example:** In an Administrator terminal, run `DISM /Online /Cleanup-Image /RestoreHealth`, wait for 100% completion, then run `sfc /scannow`.
- **Common mistakes:** Running `sfc /scannow` before `DISM` when the local component store itself is corrupted, causing SFC to fail.
- **Check yourself:** Which command repairs the local backup component store before `sfc /scannow` runs? (`DISM /Online /Cleanup-Image /RestoreHealth`)
- **Sources:** Microsoft Support, "Use the System File Checker tool to repair missing or corrupted system files", https://support.microsoft.com/en-us/windows/use-the-system-file-checker-tool-to-repair-missing-or-corrupted-system-files-79aa86cb-ca52-166a-92a3-966e85d4094e, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
