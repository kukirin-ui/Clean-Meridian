# What User Account Control (UAC) does
- **Question:** What does User Account Control (UAC) do in Windows and why does it dim the screen to ask for permission?
- **Also asked as:** What does UAC do in Windows?; Why does Windows dim the screen before installing software?; What is the UAC slider for?
- **Answer:** UAC is a Windows security boundary that runs all programs—even under an Administrator account—with a standard-user access token by default. When a program tries to modify system files in `C:\Windows`, `C:\Program Files`, or system-wide registry keys, Windows switches to the isolated Secure Desktop and prompts you to approve elevation; clicking Yes grants that specific process an administrator token. Dragging the UAC slider all the way down to "Never notify" is a common mistake because it lets any launched program gain silent administrator privileges.
- **Problem:** What User Account Control (UAC) is and why Windows dims the screen to ask permission before installing software or changing system settings.
- **Steps:**
  1. Understand that UAC is a Windows security boundary that runs all programs—even under an Administrator account—with a standard-user access token by default.
  2. When a program tries to modify system files in `C:\Windows`, `C:\Program Files`, or system-wide registry keys, Windows switches to the isolated Secure Desktop and prompts you to approve elevation.
  3. Click Yes to grant that specific process an administrator token.
  4. Avoid dragging the UAC slider all the way down to "Never notify," which allows any program you launch to gain silent administrator privileges.
- **Why it works:** UAC prevents websites, email attachments, or background scripts from silently installing malware or disabling security tools without your explicit consent, because programs run with standard-user access tokens by default and only gain administrator rights after explicit approval.
- **How we know:** Not recorded in the card.
- **Open:** The card does not state which UAC slider position is the default, only that programs launched by an Administrator account run with standard rights until approved. The card does not give a specific UAC slider value or version number for the default setting.
- **Kind:** reference
- **Branch:** 5.5 Windows configuration and administration
- **Example:** Double-clicking `setup.exe` triggers a UAC prompt showing the verified publisher name; clicking Yes lets it write to `C:\Program Files`.
- **Common mistakes:** Dragging the UAC slider all the way down to "Never notify," which allows any program you launch to gain silent administrator privileges.
- **Check yourself:** Under default UAC settings, do programs launched by an Administrator account run with full admin rights automatically? (No, they run with standard rights until approved)
- **Sources:** Microsoft Learn, "How User Account Control works", https://learn.microsoft.com/en-us/windows/security/application-security/application-control/user-account-control/how-it-works, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
