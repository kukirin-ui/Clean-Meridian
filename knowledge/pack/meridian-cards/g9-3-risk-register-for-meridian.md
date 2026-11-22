# Risk register for Meridian
- **Question:** What is a risk register, and how should I use one for a Meridian deployment?
- **Also asked as:** How do I track risks for a Meridian install?; What goes in a Meridian risk register?; Risk register template for Meridian
- **Answer:** A risk register is a living list of identified risks, each with an owner, a severity rating, a mitigation, and a review date. For a Meridian deployment, log every risk that could stop Core, Chat, Gaming, Parallel or NullCloud from working, then review it after each flash, root change or model swap.
- **Problem:** Users deploy Meridian on phones and PCs without a written record of what can fail, so risks are forgotten, duplicated or unowned. Symptoms include repeated outages, unexplained model failures, security gaps after a root change, or no one knowing which risk was already accepted.
- **Symptoms:** Repeated outages, unowned bugs, silent permission losses after root, model failures with no cause, and no record of accepted risks.
- **Steps:**
  1. List each Meridian component and its failure modes (Core permissions, Chat model availability, Gaming CPU/GPU/heat, Parallel Termux commands, NullCloud page reads).
  2. For each risk, record: ID, description, cause, impact, likelihood, severity, owner, mitigation, status, review date.
  3. Rate severity as High/Medium/Low using likelihood x impact, and set a review date at least every 30 days or after any change.
  4. Assign one owner per risk and confirm acceptance or escalation in writing.
  5. Review the register in a short standing meeting or scripted check after each flash, root change or model swap.
- **Verify:** Open the register and confirm every logged risk has an owner, a severity, a mitigation and a review date; re-run it after a change and show the updated row.
- **Why it works:** A register forces risks into one visible list with accountability and a review cycle, so nothing is forgotten between deployments and mitigations are checked instead of assumed.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** ISO 31000:2018 Risk management — Guidelines
- **Kind:** reference
- **Branch:** 9.3 Risk, ethics, and financial governance
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
