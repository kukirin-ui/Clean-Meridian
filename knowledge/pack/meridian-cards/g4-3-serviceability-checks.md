# Serviceability checks
- **Question:** What is a serviceability limit state and how do I check deflection and vibration claims?
- **Also asked as:** What is a serviceability limit state?; How do I check deflection and vibration in a building?; What is the difference between ultimate and serviceability limit states?
- **Answer:** A serviceability limit state (SLS) is the condition where a structure remains fit for its intended use under normal service loads, even if ultimate strength is not critical. You check deflection by comparing calculated or measured deflections against the relevant allowable limits (e.g. span/250 for floors, span/500 for cantilever beams), and you check vibration by measuring peak acceleration/velocity against human comfort criteria such as ISO 10137 or BS 5975. In practice, use a structural analysis tool (e.g. a finite-element or beam-frame program) to compute deflections and natural frequencies, or instrument the structure with accelerometers and dataloggers to measure dynamic response.
- **Problem:** The user wants to know what an SLS is and how to verify deflection and vibration performance, either by calculation or by measurement. Symptoms: design calculations show deflections or accelerations exceeding code limits, or complaints of floor vibration/creakiness in an existing building.
- **Symptoms:** Calculated deflection exceeds span/250; measured peak acceleration exceeds comfort limits; resident complaints of vibration; crack widths or cosmetic damage consistent with excessive deflection.
- **Steps:**
  1. Identify the governing code limits for the structure type (e.g. BS 5950, Eurocode 1, ISO 10137).
  2. For deflection: compute mid-span deflection under characteristic live load using a beam/frame model; compare to span/250 (floors), span/500 (cantilevers), or project-specific limits.
  3. For vibration: calculate natural frequencies and mode shapes; check peak acceleration against ISO 10137/BS 5975 comfort criteria (e.g. <0.5 m/s² peak for sleeping areas).
  4. If existing building, install accelerometers at representative locations and record response to traffic, footfall or machinery; compare to criteria.
  5. Document measured or calculated values with dates, load cases and tolerances; flag any exceedance for remediation.
- **Verify:** Re-run the analysis with the governing load combination and confirm deflection ratio and acceleration values are within limits; for measurements, compare recorded spectra and peak values to the relevant ISO 10137 or BS 5975 curves.
- **Why it works:** SLS checks ensure functionality, comfort and durability under normal use, not collapse; deflection and vibration limits are defined in the relevant codes and can be verified by calculation or instrumentation.
- **How we know:** Written by a model from its own knowledge. Not tested, and its sources were not opened.
- **Sources:** Eurocode 0: Basis of structural design (EN 1990), Section 1.3.2.2 and Annex A; ISO 10137:2007, Base excitations for buildings and other structures — Vibration requirements for free-standing structures; BS 5975: Code of practice for noise and vibration evaluation and control for building sites
- **Kind:** reference
- **Branch:** 4.3 Civil, structural, and construction
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
