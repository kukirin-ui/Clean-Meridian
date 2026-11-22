# Correlation vs Causation
- **Question:** What is the difference between correlation and causation, and how can I test for causation?
- **Also asked as:** correlation vs causation difference; how to prove causation not just correlation; causal inference methods
- **Answer:** Correlation means two variables move together; causation means changing one actually changes the other. To test for causation, use a controlled experiment with randomization, or a quasi-experimental method like instrumental variables, difference-in-differences, or regression discontinuity when randomization is impossible.
- **Problem:** Users see two variables correlated in data and wrongly conclude one causes the other, leading to bad decisions, false conclusions, or broken models.
- **Steps:**
  1. Identify the variables: the exposure you want to change and the outcome you want to predict.
  2. Check the correlation first as a signal, not proof.
  3. Design a controlled experiment: randomize the exposure and compare outcomes between groups.
  4. If randomization is impossible, use a quasi-experimental method such as instrumental variables, difference-in-differences, or regression discontinuity.
  5. Estimate the causal effect and check assumptions (no unmeasured confounding, valid instrument, parallel trends, etc.).
  6. Report the effect size with confidence intervals and state what would falsify the causal claim.
- **Verify:** A causal claim holds only if the design rules out alternative explanations: randomization balances confounders, or the quasi-experimental assumption is defensible. Check that the estimate survives sensitivity analysis for unmeasured confounding.
- **Why it works:** Randomization makes groups comparable on average, so any post-treatment difference can be attributed to the exposure; quasi-experimental methods exploit a known source of variation that is unrelated to confounders.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Causal Inference: The Mixtape by Scott Cunningham
- **Kind:** reference
- **Branch:** 1.3 Scientific methods
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
