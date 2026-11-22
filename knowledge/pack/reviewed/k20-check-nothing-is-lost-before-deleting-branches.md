# K20. Method: prove nothing is lost before deleting branches
- **Problem:** Old branches may hold commits that exist nowhere else.
- **Symptoms:** Many branches, and no certainty which of them are already contained in the main one.
- **Steps:**
  1. For each branch: `git merge-base --is-ancestor BRANCH main && echo contained || echo NOT contained`.
  2. Delete only the contained ones. Tag the others first: `git tag keep/BRANCH BRANCH`.
  3. Keep the old repository untouched as a backup until the new one has been used for a while.
- **Why it works:** If a branch is an ancestor of main, every one of its commits is in main.
- **Verify:** The loop prints "contained" for every branch you delete.
- **Tested:** done for 26 branches in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 13.3 Creation and execution
