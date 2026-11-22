# What Storage Sense does
- **Question:** What does Windows Storage Sense do and how does it automatically free disk space?
- **Also asked as:** Where do I configure Storage Sense in Windows 11?; What does Storage Sense do automatically?; Storage Sense Recycle Bin older than 30 days
- **Answer:** Storage Sense is a built-in Windows 10/11 maintenance tool that automatically deletes unneeded temporary files when free disk space runs low or on a set schedule (daily, weekly, or monthly). By default it cleans temporary app files and old items in the Recycle Bin (files deleted more than 30 days ago); you can also configure it to remove untouched files in the Downloads folder after a chosen number of days or dehydrate locally cached OneDrive files back to cloud-only placeholders. It never deletes files inside your Documents, Desktop, or Pictures folders.
- **Problem:** What Windows Storage Sense does and how it automatically frees disk space.
- **Steps:**
  1. Open Windows 11 Settings.
  2. Go to System > Storage > Storage Sense.
  3. Configure Storage Sense to run during low free disk space and empty Recycle Bin items older than 14 days (or your chosen number of days).
  4. Optionally configure removal of untouched files in the Downloads folder after a chosen number of days, or dehydrate locally cached OneDrive files back to cloud-only placeholders.
  5. Verify that files inside Documents, Desktop, or Pictures folders are not deleted.
- **Verify:** Where in Windows 11 Settings do you configure Storage Sense? (System > Storage > Storage Sense)
- **Why it works:** Storage Sense is a built-in maintenance tool in Windows 10 and 11 that automatically deletes unneeded temporary files when free disk space runs low or on a set schedule (daily, weekly, or monthly); it cleans temporary app files and old items in the Recycle Bin (such as files deleted more than 30 days ago) by default, and can be configured for Downloads folder cleanup or OneDrive dehydration, while never deleting files inside Documents, Desktop, or Pictures folders.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.5 Windows configuration and administration
- **Example:** Setting Storage Sense to run during low free disk space and empty Recycle Bin items older than 14 days reclaims gigabytes automatically without manual cleanup.
- **Common mistakes:** Enabling automatic cleanup of the Downloads folder without checking how many days it waits before deleting installers or documents you saved there.
- **Check yourself:** Where in Windows 11 Settings do you configure Storage Sense? (System > Storage > Storage Sense)
- **Sources:** Microsoft Support, "Manage drive space with Storage Sense", https://support.microsoft.com/en-us/windows/manage-drive-space-with-storage-sense-654f6ada-7bfc-45e5-96b1-e24c44f5123c, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
