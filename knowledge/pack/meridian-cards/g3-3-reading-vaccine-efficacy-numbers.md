# Reading vaccine efficacy numbers
- **Question:** How do I read a vaccine efficacy estimate from a trial results table?
- **Also asked as:** how to interpret vaccine efficacy percentage; what does 95% efficacy mean in a trial; how is vaccine efficacy calculated from case counts
- **Answer:** Vaccine efficacy (VE) is the relative risk reduction: VE = (1 − risk_vaccine/risk_placebo) × 100%. In a results table, take the event counts (e.g. cases in the vaccine arm and placebo arm over the same person-time), divide each arm's cases by its person-days or person-months at risk, then apply the formula. A reported 95% efficacy means the vaccine arm had 5% of the risk seen in the placebo arm.
- **Problem:** Users see a table of case counts and percentages and cannot tell whether a number is efficacy, effectiveness, or risk, and they misread it as absolute risk reduction.
- **Steps:**
  1. Identify the two arms: vaccine and placebo/control.
  2. Find the event counts and the person-time (person-days or person-months) in each arm.
  3. Compute risk in each arm: events ÷ person-time.
  4. Apply VE = (1 − risk_vaccine/risk_placebo) × 100%.
  5. Report it as a percentage with the confidence interval if given, and label it as efficacy (trial) vs effectiveness (real world).
- **Verify:** Recompute the two risks and confirm the ratio matches the reported VE; check that the denominator is person-time, not headcount, and that the confidence interval is stated.
- **Why it works:** The formula is the standard relative-risk-reduction definition used in vaccine trials, so recomputing from the raw counts confirms the reported figure.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** CDC, Principles of Epidemiology in Public Health Practice, Lesson 3 (vaccine efficacy); CDC Epidemiology and Prevention of Vaccine-Preventable Diseases (Pink Book)
- **Kind:** reference
- **Branch:** 3.3 Public health, epidemiology, and health systems
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
