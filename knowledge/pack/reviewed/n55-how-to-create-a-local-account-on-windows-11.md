# How to create a local account on Windows 11
- **Question:** How do I create a local account on Windows 11 without a Microsoft account?
- **Also asked as:** create local account windows 11 without microsoft account; add user without microsoft account windows 11; windows 11 local user account not appearing
- **Answer:** Open Settings (Win + I), go to Accounts > Other users, click Add account, then on the Microsoft sign-in prompt click "I don't have this person's sign-in information" and then "Add a user without a Microsoft account". Enter a local username, password, and three security questions, then click Next; optionally change the account type to Administrator via Change account type.
- **Problem:** You want to create an offline local user account on an existing Windows 11 PC without linking a Microsoft email address.
- **Steps:**
  1. Open Settings (`Win + I`), select Accounts, and click Other users.
  2. Click Add account next to Add other user.
  3. On the Microsoft sign-in prompt, click "I don't have this person's sign-in information."
  4. On the next screen, click "Add a user without a Microsoft account."
  5. Enter a local username, password, and three security questions, then click Next.
  6. Optional: click the new account under Other users, click Change account type, and select Administrator if the user needs admin rights.
- **Verify:** The new local account appears under Accounts > Other users and on the Windows sign-in screen.
- **Why it works:** Selecting "Add a user without a Microsoft account" creates a local SAM (Security Accounts Manager) profile stored only on the PC.
- **How we know:** Not recorded in the card.
- **Open:** The card does not state whether the new account is created as a Standard User by default, only that leaving it as a Standard User is a common mistake when it is meant to replace a primary Administrator account.
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Stop when:** The new local account appears under Accounts > Other users and on the Windows sign-in screen.
- **Common mistakes:** Leaving the new account as a Standard User when it is meant to replace a primary Administrator account.
- **Sources:** Microsoft Support, "Manage user accounts in Windows", https://support.microsoft.com/en-us/windows/manage-user-accounts-in-windows-104dc19f-6430-4b49-6a2b-e4dbd1dcdf32, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
