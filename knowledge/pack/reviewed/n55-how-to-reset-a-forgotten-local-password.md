# How to reset a forgotten local password
- **Question:** How do I reset a forgotten local Windows 10 or 11 password?
- **Also asked as:** forgot local Windows password reset; Windows 10 local account password forgotten how to reset; reset password link not showing sign-in screen
- **Answer:** On the Windows sign-in screen, enter an incorrect password and click OK so the Reset password link appears below the password box, then click it and answer the three security questions you configured when creating the local account. Enter and confirm a new password, then sign in normally. If you created a password reset USB drive earlier, insert it, click Use a password reset disk instead, and follow the wizard. If neither option was set up, sign in with a different administrator account on the PC, open Computer Management (`compmgmt.msc`), go to Local Users and Groups > Users, right-click the account, and select Set Password.
- **Problem:** You forgot the password for a local Windows 10 or 11 account and cannot sign in.
- **Steps:**
  1. On the Windows sign-in screen, enter an incorrect password and click OK so the Reset password link appears below the password box.
  2. Click Reset password and answer the three security questions you configured when creating the local account.
  3. Enter and confirm a new password, then sign in normally.
  4. If you created a password reset USB drive earlier, insert it, click Use a password reset disk instead, and follow the wizard.
  5. If neither option was set up, sign in with a different administrator account on the PC, open Computer Management (`compmgmt.msc`), go to Local Users and Groups > Users, right-click the account, and select Set Password.
- **Verify:** Stop when: You reach the Windows desktop with the new password.
- **Why it works:** Windows stores hashed answers to local security questions or reads the encrypted key on a reset disk to authorize setting a new password without erasing user files.
- **How we know:** Not recorded in the card.
- **Open:** The card warns that resetting a local password through Computer Management when EFS (Encrypting File System) files exist makes EFS-encrypted files unreadable without a certificate backup, but it does not say how to back up or recover the certificate. The card does not state what to do if the security questions cannot be answered or the reset disk is missing, leaving those failure cases uncovered.
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Stop when:** You reach the Windows desktop with the new password.
- **Common mistakes:** Resetting a local password through Computer Management when EFS (Encrypting File System) files exist, which makes EFS-encrypted files unreadable without a certificate backup.
- **Sources:** Microsoft Support, "Change or reset your password in Windows", https://support.microsoft.com/en-us/windows/security/change-or-reset-your-local-account-password-in-windows, 2026.
- **As of:** 2026-11
- **Source check:** checked in a browser on 2026-11-15: the old link was dead or out of date and was replaced with the current page
