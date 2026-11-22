# How to map a network drive
- **Question:** How do I map a network drive in Windows?
- **Also asked as:** map network drive Windows 11; map a network drive error; map network drive UNC path
- **Answer:** Open File Explorer (Win + E), select This PC, then choose Map network drive from the ... menu (Windows 10: Computer > Map network drive). Pick an unused drive letter such as Z:, enter the UNC path like \\SERVER-NAME\ShareName or \\192.168.1.50\Media, check Reconnect at sign-in (and Connect using different credentials if the NAS needs its own username and password), then click Finish.
- **Problem:** You want a shared folder on a NAS or another computer on your LAN to appear as a permanent drive letter in Windows File Explorer.
- **Steps:**
  1. Open File Explorer (`Win + E`) and select This PC in the left sidebar.
  2. On Windows 11, click the three-dot (`...`) menu in the toolbar and choose Map network drive (on Windows 10, click Computer > Map network drive).
  3. Pick an unused drive letter (such as `Z:`).
  4. Type the network path in UNC format: `\SERVER-NAME\ShareName` or `\192.168.1.50\Media`.
  5. Check Reconnect at sign-in (and Connect using different credentials if the NAS requires its own username and password), then click Finish.
- **Verify:** The mapped drive opens in File Explorer and displays the shared folder's files.
- **Why it works:** Windows mounts the SMB (Server Message Block) network share to a local drive letter so legacy programs and File Explorer can browse it like a local disk.
- **How we know:** Not recorded in the card.
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Stop when:** The mapped drive opens in File Explorer and displays the shared folder's files.
- **Common mistakes:** Using forward slashes (`/`) instead of backslashes (`\\server\share`), or mapping a share while Windows is set to a Public network profile that blocks file sharing.
- **Sources:** Microsoft Support, "Map a network drive in Windows", https://support.microsoft.com/en-us/windows/experience/connectivity-networking/file-sharing-over-a-network-in-windows, 2026.
- **As of:** 2026-11
- **Source check:** checked in a browser on 2026-11-15: the old link was dead or out of date and was replaced with the current page
