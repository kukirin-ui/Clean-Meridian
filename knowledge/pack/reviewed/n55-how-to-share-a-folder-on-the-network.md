# How to share a folder on the network
- **Question:** How do I share a folder on the network in Windows so other computers can read or write files?
- **Also asked as:** how to share a folder on the network in Windows; share a folder so other computers can access it; Windows folder sharing permissions error
- **Answer:** Set the network profile to Private, then enable Advanced Sharing on the folder with a short share name and set permissions for a specific Windows user account (Read for read-only, Change for write). Also confirm that same user account has matching NTFS permissions on the Security tab, because Windows applies the more restrictive of the two.
- **Problem:** You want other computers on your trusted home LAN to read or write files inside a specific Windows folder.
- **Steps:**
  1. Confirm your connection is set to Private under Settings > Network & internet > Wi-Fi or Ethernet properties.
  2. Right-click the folder in File Explorer, select Properties, open the Sharing tab, and click Advanced Sharing.
  3. Check Share this folder, set a short Share name without spaces, and click Permissions.
  4. Remove Everyone if you want restricted access, add your specific Windows user account, grant Read (or Change for write access), and click OK twice.
  5. Open the Security tab in folder Properties and confirm that same user account also has matching NTFS permissions.
- **Verify:** Another PC on the same network can open `\\YOUR-PC-NAME\ShareName` and view the files.
- **Why it works:** Windows enforces both SMB share permissions and underlying NTFS filesystem permissions, restricting access to authenticated local users on your LAN.
- **How we know:** Not recorded in the card.
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Stop when:** Another PC on the same network can open `\\YOUR-PC-NAME\ShareName` and view the files.
- **Common mistakes:** Granting Change permission on the Sharing tab while leaving the user with Read-only rights on the NTFS Security tab (Windows applies the more restrictive of the two).
- **Sources:** Microsoft Support, "File sharing over a network in Windows", https://support.microsoft.com/en-us/windows/file-sharing-over-a-network-in-windows-b58704b2-f53a-4b82-7bc1-80f9994725bf, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
