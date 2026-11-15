# How to stop apps from starting with Windows
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Problem:** Windows 10 or 11 boots slowly because too many background apps launch automatically at sign-in.
- **Steps:**
  1. Press `Ctrl + Shift + Esc` to open Task Manager.
  2. Click the Startup apps tab (or Startup on Windows 10) in the sidebar.
  3. Sort by Status or Startup impact to see which programs are Enabled at login.
  4. Select a non-essential app (such as chat clients, game launchers, or updaters) and click Disable in the top-right corner.
  5. Restart your PC to verify the disabled apps stay closed after boot.
- **Why it works:** Disabling an entry updates Windows StartupApproved registry flags so the shell skips launching that executable at user logon.
- **Stop when:** The Status column for each unneeded app shows Disabled.
- **Common mistakes:** Disabling audio drivers (such as Realtek HD Audio), touchpad utilities, or antivirus security agents in Startup apps.
- **Sources:** Microsoft Support, "Configure startup applications in Windows", https://support.microsoft.com/en-us/windows/configure-startup-applications-in-windows-115a420a-0bff-4a6f-90e0-1934c844e473, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
- **Area:** windows
