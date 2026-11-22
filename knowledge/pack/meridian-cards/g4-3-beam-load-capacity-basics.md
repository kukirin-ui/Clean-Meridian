# Beam load capacity basics
- **Question:** What is a structural analysis and how do I check whether a claim about a beam's load capacity is reasonable?
- **Also asked as:** how to check if a beam can hold a load; beam load capacity calculation; structural analysis basics
- **Answer:** A structural analysis checks whether a member can carry loads without failing, by comparing the internal forces and stresses it experiences against its capacity. To check a claim about a beam's load capacity, identify the beam's section properties and material strength, compute the maximum moment or shear from the loading, and compare it to the beam's bending and shear capacity using the relevant code (for example, Eurocode 3 or AISC 360).
- **Problem:** A user sees a claim that a beam can support a certain load and wants to know whether that number is realistic, or wants to understand the analysis behind it. symptoms: no calculation, no reference to section properties or code, or a load that looks far beyond what a small beam should carry.
- **Steps:**
  1. State the beam's cross-section and material (e.g. S355 steel, 200x400 mm rectangle).
  2. Draw the loading and supports, then find the maximum bending moment and shear force (e.g. with a simple beam formula M = wL^2/8 for a uniformly loaded span).
  3. Look up the section's plastic or elastic resistance, such as W_y or M_pl for bending and V_pl for shear.
  4. Compare the applied moment and shear to the capacity, applying the code's partial factors and resistance factors.
  5. If the ratio is below about 1.0 with the factors, the claim is reasonable; if it is far above, the claim is likely wrong or the beam is under-sized.
  6. Check deflection and deflection limits as a second check, since a beam can be strong but too flexible.
- **Verify:** Recompute the moment and capacity with the numbers above and confirm the utilization ratio (demand/capacity) is below the code limit; a ratio near 0.8–0.9 with adequate deflection confirms the claim is reasonable.
- **Why it works:** The comparison of demand to capacity is the core of any structural check, and code equations give the capacity directly.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Eurocode 3: Design of steel structures; AISC 360: Specification for Structural Steel Buildings
- **Kind:** reference
- **Branch:** 4.3 Civil, structural, and construction
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
