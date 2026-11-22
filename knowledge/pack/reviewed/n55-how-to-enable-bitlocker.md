# How to enable BitLocker
- **Question:** How do I enable BitLocker on Windows 10 or 11?
- **Also asked as:** How do I turn on BitLocker on Windows 10/11; Enable BitLocker C: drive; BitLocker not available on my Windows Home edition
- **Answer:** Open Control Panel > System and Security > BitLocker Drive Encryption (or search "Manage BitLocker"), click Turn on BitLocker next to C:, save the 48-digit recovery key to your Microsoft account, a USB flash drive, or a printed sheet, then choose Encrypt used disk space only or Encrypt entire drive with Compatible mode or New encryption mode and start encryption.
- **Problem:** You want to encrypt your Windows drive with BitLocker so data cannot be read if the laptop or drive is stolen.
- **Steps:**
  1. Confirm your edition supports full BitLocker (Windows 10 or 11 Pro, Enterprise, or Education; Home editions only offer simplified Device Encryption on supported hardware).
  2. Open Control Panel > System and Security > BitLocker Drive Encryption, or search "Manage BitLocker" in Start.
  3. Click Turn on BitLocker next to your operating system drive (`C:`).
  4. Save your 48-digit BitLocker recovery key to your Microsoft account, a USB flash drive, or a printed sheet—never only on the encrypted `C:` drive itself.
  5. Choose Encrypt used disk space only (faster on new PCs) or Encrypt entire drive, select Compatible mode or New encryption mode, and start encryption.
- **Verify:** BitLocker Drive Encryption shows "BitLocker on" for `C:` and you have verified your 48-digit recovery key is backed up externally.
- **Why it works:** BitLocker uses AES-128 or AES-256 full-volume encryption tied to your device's TPM (Trusted Platform Module) chip so the drive unlocks automatically on normal boot but stays locked if removed.
- **How we know:** Not recorded in the card.
- **Open:** The card does not say what to do if the 48-digit recovery key is lost or the TPM is missing; the only caution given is that updating BIOS/UEFI firmware or entering Safe Mode without the externally saved recovery key can lock you out permanently.
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Stop when:** BitLocker Drive Encryption shows "BitLocker on" for `C:` and you have verified your 48-digit recovery key is backed up externally.
- **Common mistakes:** Updating BIOS/UEFI firmware or entering Safe Mode without having the 48-digit recovery key saved externally, which locks you out of your data permanently.
- **Sources:** Microsoft Support, "Turn on device encryption", https://support.microsoft.com/en-us/windows/turn-on-device-encryption-0c453637-bc88-5f74-5105-741561aae838, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
