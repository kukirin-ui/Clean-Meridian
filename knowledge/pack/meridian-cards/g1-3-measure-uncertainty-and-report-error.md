# Measure Uncertainty and Report Error
- **Question:** How do I measure uncertainty and report a result with an error bar?
- **Also asked as:** how to report error bars; how to calculate uncertainty in a measurement; what is uncertainty in science
- **Answer:** Report uncertainty as an expanded value with a confidence statement: give the measured mean, the uncertainty (standard deviation or standard error), and the number of readings. Compute the mean and standard deviation from your repeated measurements with a small script, then report as `value ± uncertainty` with the unit, e.g. `12.3 cm ± 0.2 cm (n=5)`, and state the confidence level if required.
- **Problem:** A user has several repeated measurements of the same quantity and wants to report a single number with an error bar, but does not know how to compute or format the uncertainty.
- **Steps:**
  1. Collect repeated measurements of the same quantity in a file or list.
  2. Compute the mean with `awk` or a short Python script.
  3. Compute the standard deviation with `awk` or Python's `statistics.stdev`.
  4. Divide the standard deviation by the square root of n for the standard error.
  5. Report the result as `mean ± standard error` with the unit and n.
  6. If the distribution is unknown or n is small, use the standard deviation instead of the standard error.
  7. Check that all readings use the same units and instrument.
  8. Verify the reported uncertainty is consistent with the spread of the data.
- **Verify:** Recompute the mean and standard deviation from the raw data and confirm the reported value matches. Compare the error bar to the spread of individual readings: a standard-error bar is smaller than the scatter of single readings whenever n > 1 (it is the standard deviation divided by the square root of n).
- **Why it works:** The mean estimates the true value; the standard deviation describes the scatter of readings; the standard error describes the uncertainty of the mean. Reporting both the value and the uncertainty makes the result comparable and honest.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** JCGM 100:2008, Evaluation of measurement data: Guide to the expression of uncertainty in measurement (GUM)
- **Kind:** fix
- **Branch:** 1.3 Scientific methods
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
