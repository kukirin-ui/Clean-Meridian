# What is a material balance?
- **Question:** What is a material balance and how do I run one?
- **Also asked as:** What is a mass balance?; How do I do a material balance?; What is a process material balance?
- **Answer:** A material balance is the statement that matter is neither created nor destroyed: for any process, the mass (or molar) entering equals the mass (or molar) leaving plus the accumulation or loss. Run one by drawing the system boundary, listing all streams with their flow rates and compositions, assigning units, and solving the conservation equation for the unknown.
- **Problem:** You want to size, diagnose, or optimize a process but do not know how to account for what goes in, what comes out, and what is stored or lost. Symptoms: inconsistent yields, unexplained inventory changes, or no way to check whether a process is balanced.
- **Steps:**
  1. Draw the system boundary around the unit or plant.
  2. List every inlet and outlet stream with flow rate and composition.
  3. Assign consistent units (kg/h, kmol/h, etc.).
  4. Write the general balance: accumulation = in - out, or 0 = in - out for steady state.
  5. Plug in known values and solve for the unknown stream.
  6. Check: total in equals total out, and each component balances separately.
  7. Repeat for each unit and cascade results to the next stage.
- **Verify:** Total mass in equals total mass out (steady state), and each component's in equals its out. Cross-check with an independent unit or a spreadsheet.
- **Why it works:** It follows directly from conservation of mass, which holds for any closed system over any time interval.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Material and energy balances, standard chemical engineering textbook (e.g., Felder and Rousseau)
- **Kind:** reference
- **Branch:** 4.4 Chemical, process, industrial, and manufacturing
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
