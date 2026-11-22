# L5. micro1 job application won't submit ("Please answer all questions")
- **Problem:** the micro1 application form (jobs.micro1.ai) refuses to submit.
- **Symptoms:** "Please answer all questions" even though the only empty field is one marked "skip if you replied above".
- **Steps:**
  1. Fill the "skip" field anyway with a short reference, e.g. "See Q5 above: GitHub <url>".
  2. If the form asks for a GitHub score, generate it at https://ghfind.com/en for the GitHub username and enter the exact number.
  3. Submit.
- **Verify:** the toast "You've successfully applied to this position" appears, then the page redirects to jobs.micro1.ai/post/success.
- **Sources:** own verified run, 2026-11-05
- **Fixed by:** LinkedIn bot (with Alen)
- **Used:** micro1 Software Engineer application, 2026-11-05
- **Branch:** 5.6 Termux and Android Linux
