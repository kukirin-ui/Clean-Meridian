# Calculate beam bending moment
- **Question:** How do I calculate a beam's bending moment and check it against a section's capacity?
- **Also asked as:** how to calculate bending moment on a beam; beam bending moment capacity check; calculate section capacity bending moment
- **Answer:** Compute the bending moment from static equilibrium, M(x) = Σ forces × lever arms, then check it against the section's flexural resistance. For a plastic (yield-line) check use M_Rd = W_pl f_y, where W_pl is the plastic section modulus and f_y the yield stress; for an elastic check use M_Rd = S_x f_y (or M_cr / L^2 style lateral-torsional buckling checks with E I and ν_cr). Compare M_max with M_Rd: if M_max ≤ M_Rd the section is adequate.
- **Problem:** A user designs a beam, computes the bending moment diagram, and wants to confirm the section will not yield or fail in flexure. Symptoms: M_max exceeds M_Rd, large deflection, or a calculation that returns no moment value.
- **Symptoms:** M_max > M_Rd, excessive deflection, or a calculation that returns no moment value.
- **Steps:**
  1. Draw the simply supported or continuous beam and its loading.
  2. Compute reactions from static equilibrium: ΣF_y = 0 and ΣM = 0.
  3. Cut the beam at the critical section and write moment equilibrium: M(x) = Σ P_i (x - x_i) + Σ w_i (x - x_i)^2 / 2.
  4. Identify the maximum moment (usually at midspan for a point load, or under a uniform load).
  5. Get the section plastic modulus W_pl or elastic modulus S_x and yield stress f_y from the section table.
  6. Compute M_Rd = W_pl f_y (plastic) or M_Rd = S_x f_y (elastic); divide by the partial factor γM0 for the design value, and check lateral-torsional buckling with the code's M_cr (EN 1993-1-1, 6.3.2).
  7. Compare: if M_max ≤ M_Rd, the section is adequate; otherwise increase depth, width, or use a higher-strength material.
  8. Optionally verify deflection: δ = 5 w L^4 / (384 E I) for a simply supported beam with uniform load.
- **Verify:** Recompute M_max by hand for a simple case (e.g., point load P at midspan of span L: M_max = P L / 4) and confirm it is below W_pl f_y for a given section. In Meridian, run the same numbers in Parallel and compare.
- **Why it works:** Static equilibrium gives the internal moment; the section's plastic or elastic resistance gives the capacity; comparing the two is the standard flexure check in Eurocode 2 and equivalent codes.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Mechanics of Materials (Hibbeler), Chapter 7: Beam Deflection and Moment; EN 1993-1-1 (Eurocode 3), 6.2.5 Bending and 6.3.2 Lateral-torsional buckling
- **Kind:** fix
- **Branch:** 4.3 Civil, structural, and construction
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
