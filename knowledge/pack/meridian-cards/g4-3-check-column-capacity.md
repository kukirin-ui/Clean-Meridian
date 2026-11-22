# Check column capacity
- **Question:** How do I check a column's axial and slenderness capacity in a hand calculation?
- **Also asked as:** How do I check a column's capacity in hand calc; Column capacity check slenderness; Axial capacity of a column hand calculation
- **Answer:** Find the effective length KL, the radius of gyration r = sqrt(I/A) and the slenderness KL/r about each axis (the larger governs). AISC 360 Chapter E: Fe = π²E/(KL/r)²; if KL/r ≤ 4.71·sqrt(E/Fy), Fcr = 0.658^(Fy/Fe)·Fy, otherwise Fcr = 0.877·Fe; Pn = Fcr·Ag, design strength φc·Pn with φc = 0.90 (LRFD) or Pn/Ωc with Ωc = 1.67 (ASD). Eurocode 3 (EN 1993-1-1, 6.3.1): Nb,Rd = χ·A·fy/γM1, with χ from the buckling curve for λ̄ = sqrt(A·fy/Ncr).
- **Problem:** A user is verifying a column design by hand and needs to confirm whether the axial load and slenderness reduction are adequate. They may be using the wrong failure mode (yielding vs buckling) or forgetting the slenderness reduction.
- **Symptoms:** Column fails by buckling before reaching squash load; or a short column is over-designed because buckling was incorrectly applied; or the slenderness ratio exceeds the recommended limit.
- **Steps:**
  1. Effective length: KL = K·L, with K from the end restraint (AISC Commentary Appendix 7 table; EN 1993 uses the buckling length Lcr).
  2. Radius of gyration r = sqrt(I/A) for each axis, then KL/r; AISC recommends KL/r of 200 or less.
  3. AISC: Fe = π²E/(KL/r)²; inelastic range (KL/r ≤ 4.71·sqrt(E/Fy)): Fcr = 0.658^(Fy/Fe)·Fy; elastic range: Fcr = 0.877·Fe.
  4. AISC: Pn = Fcr·Ag; compare the demand with φc·Pn (LRFD, φc = 0.90) or Pn/Ωc (ASD, Ωc = 1.67).
  5. Eurocode 3: Ncr = π²EI/Lcr², λ̄ = sqrt(A·fy/Ncr), χ from the buckling curve of the section (a0 to d), Nb,Rd = χ·A·fy/γM1 ≥ NEd.
  6. With bending as well, use the interaction checks (AISC Chapter H; EN 1993-1-1, 6.3.3).
- **Verify:** Rework one known case: a stocky column (small KL/r) comes out close to the squash load Fy·Ag, a very slender one close to the Euler load; the design strength must exceed the factored demand.
- **Why it works:** The squash load gives the material-limited capacity and the buckling formulas reduce it for slenderness; the resistance factor (or partial factor) gives the design value compared with the demand.
- **How we know:** Written by a model from its own knowledge, then corrected by Claude (2026-11-22) to the formulas of AISC 360 Chapter E and EN 1993-1-1 6.3.1. Not checked against a worked design example.
- **Sources:** AISC 360 Specification for Structural Steel Buildings, Chapter E; EN 1993-1-1 Eurocode 3: Design of steel structures - Part 1-1, 6.3.1
- **Kind:** fix
- **Branch:** 4.3 Civil, structural, and construction
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
