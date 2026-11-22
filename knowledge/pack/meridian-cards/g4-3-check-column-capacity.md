# Check column capacity
- **Question:** How do I check a column's axial and slenderness capacity in a hand calculation?
- **Also asked as:** How do I check a column's capacity in hand calc; Column capacity check slenderness; Axial capacity of a column hand calculation
- **Answer:** Compute the effective slenderness ratio `KL/r` for the controlling axis, compare it with the code's limiting slenderness (`lambda_c` in AISC, `lambda_lim` in EC3), and select the appropriate buckling curve or reduction factor. Axial capacity starts from the squash load `P_o = F_y*A` (AISC) or `N_t = A*f_y` (EC3), then applies a combined reduction for slenderness and/or instability; for combined axial and bending, use the code's interaction equation.
- **Problem:** A user is verifying a column design by hand and needs to confirm whether the axial load and slenderness reduction are adequate. They may be using the wrong failure mode (yielding vs buckling) or forgetting the slenderness reduction.
- **Symptoms:** Column fails by buckling before reaching squash load; or a short column is over-designed because buckling was incorrectly applied; or the slenderness ratio exceeds the code limit.
- **Steps:**
  1. Determine the effective length: `KL = K * L`, using the code's effective-length factors (AISC Table B4.1, EC3 guidance for restraint).
  2. Compute the radius of gyration: `r = sqrt(I/A)` for the relevant axis, then `lambda = KL/r`.
  3. Compare `lambda` to the limiting slenderness `lambda_c` (AISC) or `lambda_lim` (EC3) to decide between inelastic and elastic buckling behavior.
  4. For axial capacity, use the squash load `P_o = F_y*A` (AISC) or `N_t = A*f_y` (EC3), then apply the code's reduction for slenderness and/or instability (e.g. AISC Chapter F, EC3 Section 6.3).
  5. For slender columns, compute the elastic buckling stress `f_e = pi^2*E/(KL/r)^2` and use the appropriate reduction factor from the code; for combined loading, use the interaction equation (AISC Chapter H, EC3 Section 6.3.3).
  6. Report the controlling mode: yielding for short stocky columns, inelastic/elastic buckling for slender columns, and check the slenderness ratio against the code limit.
- **Verify:** Check that `KL/r` is below the code limit and that the design axial strength (`P_n/phi` or `N_b/Omega`, or the EC3 design value) exceeds the applied axial demand with the correct safety factor. Cross-check with a structural analysis tool or the code's online calculator.
- **Why it works:** The squash load gives the material-limited axial capacity, while the code's slenderness reduction accounts for buckling and instability; comparing `KL/r` to the limit and applying the correct phi/Omega confirms the column is safe.
- **How we know:** Written by a model from its own knowledge. Not tested, and its sources were not opened.
- **Sources:** AISC 360 Specification for Structural Steel Buildings; EN 1993-1-1 Eurocode 3: Design of steel structures - Part 1-1
- **Kind:** fix
- **Branch:** 4.3 Civil, structural, and construction
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
