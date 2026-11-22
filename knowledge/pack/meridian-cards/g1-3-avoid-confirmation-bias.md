# Avoid Confirmation Bias
- **Question:** How do I avoid confirmation bias and cherry-picking when analyzing my data?
- **Also asked as:** how to avoid confirmation bias in data analysis; how to stop cherry-picking data; bias in data analysis how to fix
- **Answer:** Plan the analysis before looking at results: write a pre-registration or analysis plan naming the hypotheses, variables, and stopping rules, then analyze with a blinded or pre-specified pipeline. Use pre-registration, pre-registered analysis plans, and pre-computed statistics rather than picking the model after seeing the data.
- **Problem:** Users notice they only keep results that support their hypothesis, drop inconvenient data points, or switch models until something significant appears. Symptoms: surprising p-values, inconsistent results across runs, or a feeling that the analysis 'kept changing' until it worked.
- **Steps:**
  1. Write the hypothesis and analysis plan before touching the data: what you expect, what counts as evidence, and what would falsify it.
  2. Pre-register the plan in a public repository (e.g., OSF) so the plan is fixed in time.
  3. Split data into training and test sets, or use a holdout, so the test set is never used to choose the model.
  4. Report all analyses run, not only the significant ones; list excluded points and why.
  5. Use pre-registered stopping rules and pre-computed statistics to avoid post hoc model switching.
  6. Have a second person or an automated script review the pipeline for cherry-picked subsets.
- **Verify:** Check that the pre-registration date precedes the first data look, that the test-set results were not used to select the model, and that all analyses (including null results) are reported. Why: a fixed plan and a held-out test set remove the freedom to choose results after seeing the data.
- **Why it works:** A pre-specified plan and a held-out test set remove the freedom to choose results after seeing the data.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Nosek et al., 'The preregistration revolution', PNAS 115(11), 2018; Open Science Framework; The scientific method: hypothesis, prediction, test, falsification
- **Kind:** fix
- **Branch:** 1.3 Scientific methods
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
