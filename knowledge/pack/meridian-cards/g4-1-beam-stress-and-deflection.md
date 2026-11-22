# Beam stress and deflection
- **Question:** How do I measure stress, strain, and deflection in a beam or bracket?
- **Also asked as:** beam stress calculation; how to calculate beam deflection; bracket stress analysis
- **Answer:** Use the beam equations from the Mechanics of Materials handbook: bending stress σ = M·c/I, shear stress τ = V·Q/(I·b), and deflection from the Euler–Bernoulli relation EI·d²y/dx² = M(x). For a bracket, combine these with the actual load, span, and cross-section, then check the safety factor against your material's yield strength.
- **Problem:** You want to verify that a beam or bracket will not yield, buckle, or deflect too much under load, but you have no calculation or simulation to back up the design.
- **Steps:**
  1. Identify the beam as simply supported, cantilever, or fixed, and draw the free-body diagram with all loads and reactions.
  2. Compute the bending moment M(x) along the beam and find its maximum.
  3. Compute the section properties: I (second moment of area) and c (distance from neutral axis to the outermost fiber).
  4. Compute σ = M·c/I at the critical section and compare with the material yield strength.
  5. Compute shear stress τ = V·Q/(I·b) at the critical section, usually the support.
  6. Compute deflection by integrating EI·y'' = M(x), or use the standard formulas for the loading case.
  7. Check deflection limits, e.g. L/360 for bridges, L/16 for floor beams, L/180 for cantilever ends.
  8. If needed, refine with a finite-element model in a tool like FreeCAD or a CAD package.
  9. verify":"Recompute by hand for a simple case (e.g. cantilever with end load: δ = PL³/(3EI), σ = PL/c) and compare with a FEA result; agreement within a few percent confirms the method.","why":"The equations come from equilibrium, constitutive relations, and the Euler–Bernoulli assumption, so they are exact for slender beams with linear elastic material.
  10. sources:**Mechanics of Materials (Gere & Timoshenko)**, and the standard beam tables in any engineering mechanics reference.
- **Verify:** Recompute by hand for a simple case (e.g. cantilever with end load: δ = PL³/(3EI), σ = PL/c) and compare with a FEA result; agreement within a few percent confirms the method.
- **Why it works:** The equations come from equilibrium, constitutive relations, and the Euler–Bernoulli assumption, so they are exact for slender beams with linear elastic material.
- **How we know:** Written by a model from its own knowledge. Not tested, and its sources were not opened.
- **Sources:** Mechanics of Materials (Gere & Timoshenko)
- **Kind:** fix
- **Branch:** 4.1 Mechanical, aerospace, and automotive
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
