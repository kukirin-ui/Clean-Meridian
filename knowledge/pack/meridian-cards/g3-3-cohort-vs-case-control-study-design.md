# Cohort vs case-control study design
- **Question:** What is the difference between a cohort study and a case-control study?
- **Also asked as:** cohort vs case-control study design difference; what is the difference between cohort and case-control studies; cohort study and case-control study comparison
- **Answer:** A cohort study follows a group of people who share a starting exposure status (exposed vs unexposed) forward in time to see who develops the outcome; a case-control study starts with people who already have the outcome (cases) and compares their past exposures to those without it (controls), looking backward. In a cohort study you can measure incidence and calculate relative risk; in a case-control study you estimate an odds ratio because incidence cannot be computed directly.
- **Problem:** Researchers and students need to choose or interpret the right study design, and often confuse the direction of inference and the measures they can produce.
- **Steps:**
  1. Identify the starting point: cohort begins with exposure status, case-control begins with outcome status.
  2. Determine the time direction: cohort is prospective (or retrospective using past records), case-control looks back at exposures.
  3. Compute the measure: cohort gives incidence and relative risk (or risk difference); case-control gives an odds ratio.
  4. Check feasibility: cohort is costly and slow for rare outcomes; case-control is fast and cheap for rare outcomes but prone to recall and selection bias.
  5. State the direction of inference: cohort moves exposure -> outcome; case-control moves outcome -> exposure.
- **Verify:** For a cohort study, confirm you can compute incidence in exposed and unexposed and a relative risk. For a case-control study, confirm you can compute the odds ratio: the odds of exposure among cases divided by the odds of exposure among controls, (a/c)/(b/d) = ad/bc, with a and c the exposed and unexposed cases, b and d the exposed and unexposed controls.
- **Why it works:** The design determines what can be measured: only a cohort with complete follow-up yields true incidence and risk ratios, while a case-control design is forced to use an odds ratio as a proxy for relative risk, which equals the risk ratio when the disease is rare (the rare-disease assumption).
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Epidemiology: An Introduction by Kenneth J. Rothman; Modern Epidemiology, 4th edition (Lash, VanderWeele, Haneuse and Rothman, 2021)
- **Kind:** reference
- **Branch:** 3.3 Public health, epidemiology, and health systems
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
