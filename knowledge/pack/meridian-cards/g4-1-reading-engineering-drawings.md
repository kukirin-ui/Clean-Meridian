# Reading engineering drawings
- **Question:** How do I read and interpret an engineering drawing (dimensions, tolerances, GD&T)?
- **Also asked as:** How to read a mechanical engineering drawing; What do dimensions, tolerances and GD&T mean on a drawing; How to interpret a technical drawing for machining
- **Answer:** Start at the title block for scale, units and material, then read the views left to right and top to bottom, and resolve every dimension against the tolerance and the GD&T callout on the feature. The key command for a drawing is the feature control frame, a box with a symbol, a tolerance value and sometimes a datum reference, which defines the geometric requirement (flatness, perpendicularity, position, etc.).
- **Problem:** The user sees a drawing full of numbers and symbols and cannot tell what is machinable, what fits, or which feature controls which. Symptoms: ambiguous hole sizes, parts that will not assemble, repeated 'why is this dimension off' questions, and uncertainty about whether a tolerance is a limit or a bonus.
- **Symptoms:** Numbers with no meaning, unclear hole sizes, parts that will not assemble, repeated 'why is this dimension off' questions, uncertainty whether a tolerance is a limit or a bonus.
- **Steps:**
  1. Read the title block: drawing number, scale, units (mm or in), material, finish and revision.
  2. Identify the view order: principal view first, then auxiliary and section views; check the third-angle projection symbol (US/ISO) or first-angle (ISO/Europe).
  3. List every dimension and note the unit; convert if needed with a calculator or a unit converter app.
  4. Find every tolerance callout: limits of size (e.g. 10.0 +0.2/0), geometric tolerance (feature control frame), and surface finish symbol.
  5. Decode the feature control frame: symbol, tolerance zone (linear, angular, cylindrical), and datum references (A, B, C) read left to right.
  6. Check datum reference frames: primary, secondary and tertiary datums establish the coordinate system the geometric tolerances are measured from.
  7. Verify stack-up: combine position and size tolerances to confirm the part fits its mate.
  8. Confirm with the drawing's general notes and tolerances block before machining or ordering.
- **Verify:** Pick one dimension and one GD&T callout, state the acceptable range and the datum reference in your own words, then check against the drawing. A second check is to ask a colleague to read the same callout and confirm you both get the same tolerance zone.
- **Why it works:** The title block fixes units and material, the view order fixes what you are looking at, dimensions give size limits, and the feature control frame plus datum references define the geometric requirement and its measurement reference, so all three together determine whether a feature is acceptable.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** ASME Y14.5, Dimensioning and Tolerancing (GD&T standard)
- **Kind:** fix
- **Branch:** 4.1 Mechanical, aerospace, and automotive
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
