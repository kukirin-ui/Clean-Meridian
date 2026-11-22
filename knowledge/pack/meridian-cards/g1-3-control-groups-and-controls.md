# Control Groups and Controls
- **Question:** What is a control group and why does omitting one invalidate a result?
- **Also asked as:** what is a control group in an experiment; why do control groups matter; what is the difference between control and experimental group
- **Answer:** A control group is the comparison group that receives no treatment (or a placebo/standard condition) while the experimental group receives the variable being tested. Omitting it invalidates the result because you cannot attribute any change to your treatment — the observed effect may be caused by time, environment, or natural variation, and there is no baseline to subtract from.
- **Problem:** A user runs an experiment (e.g., testing a fertilizer, a drug, a code change, or a model prompt) and reports an improvement without a control, so the claimed cause is unsupported.
- **Steps:**
  1. Identify the variable being tested (the independent variable).
  2. Define the control: what happens to everything except that variable — placebo, no treatment, or standard condition.
  3. Run the control in parallel with the experimental group under identical conditions (same time, place, sample, and measurement).
  4. Measure the same outcome with the same method in both groups.
  5. Compare the difference in outcomes; attribute any difference to the treatment only if the control shows no systematic change.
  6. Report the control result alongside the experimental result.
  7. Common mistake: using a before/after comparison as a substitute for a control — history and maturation confound the result.
- **Verify:** Check that the control group received no active treatment and that both groups share the same conditions; if the control also changed, the treatment effect cannot be isolated.
- **Why it works:** A control provides the baseline rate of change, so any excess change in the experimental group can be attributed to the treatment rather than to external factors.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** UNFILLED
- **Kind:** reference
- **Branch:** 1.3 Scientific methods
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
