# Controlling reaction temperature
- **Question:** My reaction vessel is too hot — how do I control temperature safely?
- **Also asked as:** how to keep a reaction at constant temperature; temperature control for exothermic reactions; cool down a hot reaction vessel
- **Answer:** Use a controlled cooling bath or a PID temperature controller with a calibrated sensor, and add reagent slowly so the vessel stays within its safe range. Never remove a hot vessel from an open flame or cool it with cold water unless the procedure allows it.
- **Problem:** The reaction is running away or the vessel exceeds its safe temperature, risking boiling over, decomposition, or fire.
- **Symptoms:** Vessel is warm to hot, temperature reading climbs, condensation or steam, smell of boiling solvent, or the reaction visibly boils over.
- **Steps:**
  1. Identify the safe temperature range for the reaction and the vessel material.
  2. Set a cooling bath (e.g. ice/salt water) or a PID controller to the target temperature.
  3. Place a calibrated thermometer or thermocouple in the vessel.
  4. Add reagents slowly and monitor the reading; if it rises, reduce flow or increase cooling.
  5. Stop the reaction and quench it if the temperature cannot be brought under control.
- **Verify:** Check the recorded temperature stays within the stated range and that the cooling rate matches the heat output.
- **Why it works:** A PID controller adjusts cooling in proportion to the error between setpoint and measured temperature, preventing overshoot.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** UNFILLED
- **Kind:** fix
- **Branch:** 2.3 Chemistry
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
