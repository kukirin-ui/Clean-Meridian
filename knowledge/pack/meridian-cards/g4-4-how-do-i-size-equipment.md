# How do I size equipment?
- **Question:** How do I size a pump, pipe, or heat exchanger from first principles?
- **Also asked as:** How do I calculate pump size?; How do I size a pipe for a given flow rate?; How do I pick a heat exchanger size?
- **Answer:** Use the governing equation for the duty, then apply a margin. For a pump, use the system curve: H = H_static + (Q/K)^2, and pick a pump curve that intersects it. For pipe, use Darcy–Weisbach: ΔP = f (L/D) (ρv²/2), or the simpler Hazen–Williams for water. For a heat exchanger, use Q = U A ΔT_lm and solve for area A = Q/(U ΔT_lm).
- **Problem:** You have a flow rate, head/pressure, or duty, and need a physical size (pump curve, pipe ID, or exchanger area) that will actually move or transfer the required amount. Symptoms: pump runs too far off its curve, pipe is undersized and pressure drops too much, or exchanger is too small and outlet temperature misses spec.
- **Steps:**
  1. Fix the duty: flow rate Q, fluid properties (ρ, μ, cp), and required head or temperature change.
  2. Pump: compute required head H from the system curve H = Δz + (P2−P1)/ρg + (v2²−v1²)/2g + losses, with the losses from pipe friction (Darcy–Weisbach) and fittings (K values); then pick a pump whose curve crosses this system curve at the duty flow.
  3. Pipe: choose ID, compute velocity v = Q/A, then ΔP = f (L/D)(ρv²/2) with f from Moody or Swamee–Jain; iterate ID until ΔP is acceptable.
  4. Heat exchanger: compute Q = m_dot cp ΔT, then A = Q/(U ΔT_lm), correcting for fouling and approach temperature.
  5. Add margin: typically 10–20% on flow/head and 15–25% on area, then confirm against vendor curves or standards.
- **Verify:** Check that the selected pump operating point lies on its curve at the required flow and head; check pipe velocity is 1–2.5 m/s (liquid) and exchanger outlet meets target ΔT. Why: the equations are conservation of mass, energy, and momentum, so a correct solution satisfies all three simultaneously.
- **Why it works:** The equations are conservation of mass, energy, and momentum, so a correct solution satisfies all three simultaneously.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Crane Technical Paper 410, Flow of Fluids through Valves, Fittings, and Pipe; Incropera & DeWitt, Fundamentals of Heat and Mass Transfer
- **Kind:** fix
- **Branch:** 4.4 Chemical, process, industrial, and manufacturing
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
