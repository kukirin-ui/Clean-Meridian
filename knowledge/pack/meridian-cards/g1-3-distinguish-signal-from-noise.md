# Distinguish Signal from Noise
- **Question:** How do I tell whether a result is a real effect or just random noise?
- **Also asked as:** How do I know if my measurement is real or just noise?; What is statistical significance?; How do I tell if a model improvement is real?
- **Answer:** Compare your result against a null model using a proper test: compute a statistic (mean difference, t-value, or likelihood ratio), then get its p-value or confidence interval from the null distribution. A result is real when the effect is larger than what chance alone would produce at your threshold (commonly p < 0.05, i.e. less than 5% of the null would be this extreme).
- **Problem:** You run an experiment, benchmark, or A/B test and see a number that looks good, but you cannot tell whether it reflects a true effect or random variation. Symptoms: results change when you resample or reorder data, effect sizes shrink with more samples, or different runs give different winners.
- **Steps:**
  1. State the null hypothesis: the effect is zero (no difference, no improvement).
  2. Choose the right test for your data: t-test for means, chi-square for counts, likelihood-ratio or bootstrap for models.
  3. Compute the test statistic and its p-value or confidence interval under the null.
  4. Check the effect size, not just significance: a tiny effect can be significant with enough samples.
  5. Repeat with independent data or cross-validation to confirm it is not an artifact of one run.
  6. Report both the estimate and its uncertainty, and note the sample size needed to detect the effect.
- **Verify:** Re-run the experiment on resampled or held-out data and confirm the effect persists; check that the confidence interval excludes the null value and that the p-value is below your threshold.
- **Why it works:** The null distribution tells you how often you would see this extreme result if there were no real effect, so a low probability means the observation is unlikely to be noise.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Statistics in Plain English by Timothy C. Urdan; The Elements of Statistical Learning by Hastie, Tibshirani and Friedman
- **Kind:** fix
- **Branch:** 1.3 Scientific methods
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
