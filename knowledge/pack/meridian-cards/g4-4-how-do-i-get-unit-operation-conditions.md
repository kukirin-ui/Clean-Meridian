# How do I get unit-operation conditions?
- **Question:** How do I find the operating conditions (T, P, flow) for a unit operation?
- **Also asked as:** How do I get the operating conditions for a unit operation?; Where do I find T, P and flow for a unit operation?; How do I read unit operation conditions?
- **Answer:** Unit-operation conditions (temperature T, pressure P and flow rate) come from the process flowsheet or equipment datasheet, not from the Meridian app. Open the flowsheet, select the unit-operation block, and read its operating point annotation; the equipment datasheet gives the design values. The app can only report the current state if it exposes process data, so compare app readings with the flowsheet values.
- **Problem:** The user wants the operating conditions (T, P, flow) of a unit operation but cannot find them in the app or flowsheet.
- **Steps:**
  1. Open the process flowsheet or equipment datasheet for the unit operation.
  2. Locate the unit-operation block and read its operating point: temperature (T), pressure (P) and flow rate.
  3. Check the equipment datasheet for the design values of the same unit.
  4. If the app exposes process data, query the unit's current values and compare them with the flowsheet/datasheet values.
  5. Record the flowsheet or datasheet values as the unit's operating conditions.
- **Verify:** The T, P and flow values match the equipment datasheet or flowsheet annotation for that unit.
- **Why it works:** The flowsheet and datasheet are the authoritative source for unit-operation conditions; the app reports the current state, so comparing them confirms the operating point.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** UNFILLED
- **Kind:** fix
- **Branch:** 4.4 Chemical, process, industrial, and manufacturing
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
