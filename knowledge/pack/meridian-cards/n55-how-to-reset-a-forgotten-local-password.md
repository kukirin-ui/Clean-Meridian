# How to reset a forgotten local password
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Problem:** You forgot the password for a local Windows 10 or 11 account and cannot sign in.
- **Steps:**
  1. On the Windows sign-in screen, enter an incorrect password and click OK so the Reset password link appears below the password box.
  2. Click Reset password and answer the three security questions you configured when creating the local account.
  3. Enter and confirm a new password, then sign in normally.
  4. If you created a password reset USB drive earlier, insert it, click Use a password reset disk instead, and follow the wizard.
  5. If neither option was set up, sign in with a different administrator account on the PC, open Computer Management (`compmgmt.msc`), go to Local Users and Groups > Users, right-click the account, and select Set Password.
- **Why it works:** Windows stores hashed answers to local security questions or reads the encrypted key on a reset disk to authorize setting a new password without erasing user files.
- **Stop when:** You reach the Windows desktop with the new password.
- **Common mistakes:** Resetting a local password through Computer Management when EFS (Encrypting File System) files exist, which makes EFS-encrypted files unreadable without a certificate backup.
- **Sources:** Microsoft Support, "Change or reset your password in Windows", https://support.microsoft.com/en-us/windows/change-or-reset-your-password-in-windows-8271d17c-9f9e-443f-835a-8318c8f68b9c, 2026.
- **As of:** 2026-11
- **Source check:** written from the named sources; the links have not been opened and confirmed yet
- **Area:** windows
