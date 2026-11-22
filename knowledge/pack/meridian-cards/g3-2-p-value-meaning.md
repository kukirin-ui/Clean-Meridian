# P-value meaning
- **Question:** What is a p-value, and why do people say it is not the probability that a result is real?
- **Also asked as:** what does p-value mean; is p-value probability that null hypothesis is true; how to interpret p-value
- **Answer:** A p-value is the probability, under the assumption that the null hypothesis is true, of obtaining a result at least as extreme as the one observed. It is not the probability that the null hypothesis is true, nor the probability that the result is 'real' or due to chance; it conditions on the null being true and measures how compatible the data are with that assumption.
- **Problem:** Users see a small p-value (e.g. <0.05) and conclude the effect is real, or that the null is probably true. This misreading leads to false positives, p-hacking, and overstated conclusions.
- **Steps:**
  1. State the null hypothesis H0 and the test statistic.
  2. Compute the test statistic from the data (e.g. t, chi-square, F).
  3. Find the p-value as the tail probability of the test statistic under H0 (e.g. via `python -c "import scipy.stats as s; print(2*s.t.sf(3.2, df=20))"`).
  4. Compare the p-value to a pre-specified alpha (commonly 0.05) and report the exact value with the test and sample size.
  5. Report effect size and confidence interval alongside the p-value; do not rely on p alone.
- **Verify:** A p-value of 0.03 means: if H0 were true, results this extreme or more extreme would occur 3% of the time by chance. Check that the reported p matches the test statistic and df, and that the conclusion is phrased as 'incompatible with H0 at alpha' rather than 'probability H0 is true'.
- **Why it works:** The p-value is defined as P(data or more extreme | H0), a conditional probability on the null, not P(H0 | data). Bayes factors or direct posterior probabilities of hypotheses are needed to make the latter statement, and they require prior information.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Wasserstein and Lazar, 'The ASA Statement on p-Values: Context, Process, and Purpose', The American Statistician 70(2), 2016
- **Kind:** reference
- **Branch:** 3.2 Medicine, clinical and biomedical sciences
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
