# How do I read an equipment datasheet?
- **Question:** How do I read and understand a datasheet for a pump or valve?
- **Also asked as:** How to read a pump datasheet; What do the numbers on a valve datasheet mean; Pump datasheet interpretation
- **Answer:** Read a datasheet top to bottom: identify the equipment and manufacturer, then the nominal rating (flow, head/pressure, size), operating conditions (temperature, fluid, pressure), materials of construction, and performance curve. For a pump, the key curve is flow vs. head at a given speed; for a valve, the key data are size, rating, characteristic, and Cv/Kv. Always confirm units and the reference conditions (e.g., NPSH required at 50 Hz), because the same number means different things in imperial and metric.
- **Problem:** A user is handed a pump or valve datasheet and does not know which figures matter, or they pick the wrong size/curve and the equipment underperforms or fails. Symptoms: wrong valve Cv, pump running away or cavitating, units mismatch (GPM vs m³/h, psi vs bar), and unclear material compatibility.
- **Steps:**
  1. Identify the equipment and manufacturer on the title block.
  2. Read the nominal rating: size, design pressure, design temperature, and the rated flow or Cv/Kv.
  3. Read the operating conditions: fluid, viscosity, density, suction/discharge pressure, and ambient or media temperature.
  4. For a pump, locate the performance curve: flow on the x-axis, head or efficiency on the y-axis, and note the speed and NPSHr.
  5. For a valve, locate the flow coefficient (Cv for US units, Kv for metric) and the characteristic curve (linear, equal percentage, quick opening).
  6. Check materials of construction against the fluid (e.g., cast iron, stainless steel 304/316, bronze, elastomer seats).
  7. Convert units if needed: 1 US gpm ≈ 0.227 m³/h; 1 bar ≈ 14.5 psi; 1 inch ≈ 25.4 mm.
  8. Cross-check the selected size against the curve so the operating point sits in the efficient region, not at the far left (low flow, high head) or far right.
  9. Record the reference conditions and any derating notes (e.g., 50 Hz vs 60 Hz speed change).
  10. If a number is ambiguous, ask the supplier for the test report or curve data.
- **Verify:** Recompute one value from the datasheet, e.g. convert the rated flow to both GPM and m³/h and confirm it matches the curve, or compute Cv from the valve characteristic and compare with the tabulated Cv. Confirm the selected size gives a positive NPSH margin (NPSHa > NPSHr) and that the operating point lies on the pump curve.
- **Why it works:** Datasheets list the same physical quantities in different unit systems and reference conditions; converting units and matching the operating point to the published curve confirms the equipment will perform as specified rather than cavitating, flashing, or oversized.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Manufacturer installation and operating manuals (e.g., pump and valve datasheet templates); ISO 13709 / API 610 for centrifugal pumps; ISO 5208 / IEC 60534 for valves
- **Kind:** fix
- **Branch:** 4.4 Chemical, process, industrial, and manufacturing
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
