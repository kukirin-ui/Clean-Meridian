# M34. A coding agent has access to all your repositories
- **Problem:** A GitHub App installed with "All repositories" can read and change every repository, including private ones, and can merge without you.
- **Symptoms:** Commits or merges you did not make; an app listed under Settings > Applications with access to all repositories.
- **Steps:**
  1. GitHub > Settings > Applications > Installed GitHub Apps > Configure.
  2. Change "Repository access" to "Only select repositories" and pick the one it needs.
  3. Review Settings > Security log for what it did.
  4. Let agents open pull requests; keep the merge and the signing for yourself.
- **Why it works:** Access should match the task. One repository is enough for one job.
- **Verify:** The app's page lists exactly the repositories you chose.
- **Tested:** done on the owner's GitHub account, October 2026
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
