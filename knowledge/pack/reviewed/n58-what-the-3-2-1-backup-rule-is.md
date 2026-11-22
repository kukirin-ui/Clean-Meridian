# What the 3-2-1 backup rule is
- **Question:** What is the 3-2-1 backup rule and how do I apply it to protect my data?
- **Also asked as:** 3-2-1 backup rule explained; how many backups are required; why one backup must be offsite
- **Answer:** The 3-2-1 backup rule requires at least 3 total copies of your data (1 primary live copy plus 2 backups), stored on at least 2 different storage media or independent systems, with at least 1 copy kept offsite or offline/immutable. Local sync tools like OneDrive or Google Drive alone are not complete backups unless version history or immutable snapshots are enabled, because deleting or ransomware-encrypting a local file immediately syncs the damage to the cloud. Testing restores regularly ensures backups are actually readable.
- **Problem:** How to structure backups using the 3-2-1 rule so hardware failure, theft, or ransomware cannot destroy your data.
- **Steps:**
  1. Keep at least 3 total copies of your data (1 primary live copy plus 2 backups).
  2. Store them on at least 2 different storage media or independent systems.
  3. Keep at least 1 copy offsite or offline/immutable.
  4. Do not rely on local sync tools like OneDrive or Google Drive alone unless version history or immutable snapshots are enabled.
  5. Test restores regularly to ensure backups are actually readable.
- **Verify:** Testing restores regularly ensures backups are actually readable.
- **Why it works:** The 3-2-1 rule requires at least 3 total copies of your data (1 primary live copy plus 2 backups), stored on at least 2 different storage media or independent systems, with at least 1 copy kept offsite (or offline/immutable). Local sync tools like OneDrive or Google Drive alone are not complete backups because deleting or ransomware-encrypting a local file immediately syncs the damage to the cloud unless version history or immutable snapshots are enabled. Testing restores regularly ensures backups are actually readable.
- **How we know:** Not recorded in the card.
- **Open:** The card notes the CISA source could not be opened on 2026-11-15 (site blocks automated browsers), so the rule's specifics rest on the card's own explanation rather than a verified source.
- **Kind:** reference
- **Branch:** 5.8 Telecommunications
- **Example:** Your photos live on your laptop SSD (copy 1), back up nightly to an external USB drive (copy 2), and sync versioned snapshots to an encrypted offsite cloud bucket (copy 3).
- **Common mistakes:** Leaving an external backup drive plugged in 24/7 where ransomware can encrypt both your PC and the backup drive simultaneously.
- **Check yourself:** In the 3-2-1 rule, why must at least one backup copy be stored offsite or offline? (To survive local disasters like fire, theft, or ransomware encrypting connected drives)
- **Sources:** CISA, "Data Backup Options", https://www.cisa.gov/sites/default/files/publications/data_backup_options.pdf, 2026.
- **As of:** 2026-11
- **Source check:** not confirmed: the site blocks automated browsers, so the link could not be opened on 2026-11-15 (not known to be dead)
