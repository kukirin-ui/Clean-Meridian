# K20. Method: prove nothing is lost before deleting branches
- **Question:** How do I check which git branches are contained in main before deleting them?
- **Also asked as:** check if branch is contained in main; git branch contained in main; delete old branches safely
- **Answer:** Run `git merge-base --is-ancestor BRANCH main && echo contained || echo NOT contained` for each branch to see whether it is already contained in main. Delete only the branches that print `contained`; tag the others first with `git tag keep/BRANCH BRANCH` so they can be recovered. Keep the old repository untouched as a backup until the new one has been used for a while.
- **Problem:** Old branches may hold commits that exist nowhere else. Many branches, and no certainty which of them are already contained in the main one.
- **Symptoms:** Many branches, and no certainty which of them are already contained in the main one.
- **Steps:**
  1. For each branch: `git merge-base --is-ancestor BRANCH main && echo contained || echo NOT contained`.
  2. Delete only the contained ones. Tag the others first: `git tag keep/BRANCH BRANCH`.
  3. Keep the old repository untouched as a backup until the new one has been used for a while.
- **Verify:** The loop prints "contained" for every branch you delete.
- **Why it works:** If a branch is an ancestor of main, every one of its commits is in main.
- **How we know:** Tested: done for 26 branches in the build workspace only (automated tests), not yet on a phone.
- **Open:** The card says the loop prints 'contained' for every branch you delete, but the command itself prints 'NOT contained' for branches that are not ancestors of main, so only the contained ones should be deleted. Tested only for 26 branches in the build workspace (automated tests), not yet on a phone.
- **Tested:** done for 26 branches in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 13.3 Creation and execution
