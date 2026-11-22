# Checking electrical load capacity
- **Question:** How do I check whether my building's electrical load matches the supply capacity?
- **Also asked as:** How do I know if my home electrical panel can handle my appliances?; What is electrical load calculation and how do I do it?; How much power can my house's electrical supply take?
- **Answer:** Use an electrical load calculation: add up the connected load of every circuit and compare it to the panel's rated current (or breaker sizes) and the supply's maximum current from your utility. For a quick check, measure the actual current drawn by switching everything on and compare it to the breaker rating; a licensed electrician should confirm any upgrade, since wiring, meter and utility limits may also need changing.
- **Problem:** The user wants to know whether their building's electrical demand fits the available supply, to avoid overloading breakers, nuisance trips, or fire risk. Symptoms: frequent breaker trips, dimming lights when appliances start, or uncertainty about adding high-power loads such as heat pumps, EV chargers or pools.
- **Symptoms:** Breaker trips, nuisance reclosures, lights dimming under load, or a panel that feels undersized for new appliances.
- **Steps:**
  1. List every circuit and its connected load in watts (nameplate or running wattage).
  2. Sum the loads per circuit, then per panel, using the correct demand factors from the relevant standard (e.g. NEC Article 220, such as Table 220.42, or the national wiring rules based on IEC 60364).
  3. Convert total watts to current: I = P / (V × power factor), e.g. 230 V single-phase: I = P / 230.
  4. Compare the total current to the panel and main breaker rating (e.g. 100 A at 230 V ≈ 23 kVA) and to the utility supply limit.
  5. Check the meter, service entrance conductors and grounding; any mismatch means upgrading the panel, service or supply, done by a licensed electrician.
  6. Optionally measure actual current with a clamp meter while running the heaviest loads to validate the calculation.
- **Verify:** Recalculate with the measured current and confirm it stays below the breaker rating with margin (typically 80% or less for continuous loads). A licensed electrician's inspection and, if needed, a utility meter reading confirm the supply limit.
- **Why it works:** Breakers and fuses are sized to a current; if connected load exceeds the rating, they will trip or overheat. The calculation predicts this before it happens, and measurement validates it on the live installation.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** IEC 60364 Low-voltage electrical installations; NEC (National Electrical Code) Article 220, Branch-Circuit, Feeder and Service Load Calculations
- **Kind:** fix
- **Branch:** 4.5 Architecture, building, and urban systems
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
