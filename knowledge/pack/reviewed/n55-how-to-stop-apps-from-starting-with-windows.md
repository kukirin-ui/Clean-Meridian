# How to stop apps from starting with Windows
- **Question:** How to stop apps from starting with Windows?
- **Also asked as:** how to stop apps from starting with Windows; disable startup apps Windows 10 11; Windows boots slowly background apps launch automatically
- **Answer:** Windows 10 or 11 boots slowly because too many background apps launch automatically at sign-in. Open Task Manager with `Ctrl + Shift + Esc`, go to the Startup apps tab, sort by Status or Startup impact, then select a non-essential app and click Disable. Restart your PC to verify the disabled apps stay closed after boot.
- **Problem:** Windows 10 or 11 boots slowly because too many background apps launch automatically at sign-in.
- **Steps:**
  1. Press `Ctrl + Shift + Esc` to open Task Manager.
  2. Click the Startup apps tab (or Startup on Windows 10) in the sidebar.
  3. Sort by Status or Startup impact to see which programs are Enabled at login.
  4. Select a non-essential app (such as chat clients, game launchers, or updaters) and click Disable in the top-right corner.
  5. Restart your PC to verify the disabled apps stay closed after boot.
- **Verify:** The Status column for each unneeded app shows Disabled.
- **Why it works:** Disabling an entry updates Windows StartupApproved registry flags so the shell skips launching that executable at user logon.
- **How we know:** Not recorded in the card.
- **Open:** The card warns against disabling audio drivers (such as Realtek HD Audio), touchpad utilities, or antivirus security agents in Startup apps, but does not say which apps are safe to disable beyond 'non-essential' examples like chat clients, game launchers, or updaters.
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Stop when:** The Status column for each unneeded app shows Disabled.
- **Common mistakes:** Disabling audio drivers (such as Realtek HD Audio), touchpad utilities, or antivirus security agents in Startup apps.
- **Sources:** Microsoft Support, "Configure startup applications in Windows", https://support.microsoft.com/en-us/windows/configure-startup-applications-in-windows-115a420a-0bff-4a6f-90e0-1934c844e473, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
