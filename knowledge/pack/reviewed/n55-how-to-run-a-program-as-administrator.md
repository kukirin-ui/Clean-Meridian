# How to run a program as administrator
- **Question:** How do I run a program as administrator on Windows 10 or 11?
- **Also asked as:** how to run as administrator; access is denied administrator; run program as admin Windows 10 11
- **Answer:** Right-click the program, Command Prompt, or PowerShell shortcut and choose Run as administrator, or press `Ctrl + Shift + Enter` after selecting it in Start search; confirm the UAC prompt with Yes. An elevated Command Prompt shows `Administrator: Command Prompt` in its title bar and starts in `C:\Windows\System32`.
- **Problem:** A command-line tool, installer, or utility fails with "Access is denied" and needs elevated Administrator privileges in Windows 10 or 11.
- **Symptoms:** Access is denied
- **Steps:**
  1. Open the Start menu or File Explorer and locate the program, Command Prompt, or PowerShell shortcut.
  2. Right-click the icon and select Run as administrator (or press `Ctrl + Shift + Enter` after highlighting it in Start search).
  3. Review the User Account Control (UAC) prompt to confirm the program name and publisher, then click Yes.
  4. Verify elevation—for example, an elevated Command Prompt shows `Administrator: Command Prompt` in its title bar and starts in `C:\Windows\System32`.
- **Verify:** The program opens with elevated rights and completes the restricted task.
- **Why it works:** Requesting elevation attaches your account's full Administrator security token to that single process and any child processes it spawns.
- **How we know:** Not recorded in the card.
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Stop when:** The program opens with elevated rights and completes the restricted task.
- **Common mistakes:** Running web browsers or everyday apps as Administrator, which gives any exploit inside that app full control over Windows.
- **Sources:** Microsoft Learn, "How User Account Control works", https://learn.microsoft.com/en-us/windows/security/application-security/application-control/user-account-control/how-it-works, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
