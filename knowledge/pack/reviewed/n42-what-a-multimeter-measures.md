# What a multimeter measures
- **Question:** What does a multimeter measure and how do I connect the probes for voltage, resistance, and continuity?
- **Also asked as:** What does a multimeter measure?; How do I measure voltage, resistance and continuity with a multimeter?; What is continuity on a multimeter?
- **Answer:** A digital multimeter measures DC and AC voltage (V), DC and AC current (A), resistance in ohms (Ω), and continuity (beeping when resistance is below roughly 30 Ω to 50 Ω). Measure voltage in parallel: touch the black probe (COM) to ground and the red probe (VΩ) to the test point while the circuit is powered. Measure resistance and continuity only on unpowered, discharged circuits, because the meter injects its own small test voltage; measure current in series by breaking the circuit and moving the red lead to the A jack. Never measure mains voltage without a meter rated CAT III or CAT IV.
- **Problem:** What a digital multimeter (DMM) measures and how to connect its probes safely for voltage, resistance, and continuity.
- **Steps:**
  1. Set the meter to the V DC setting.
  2. Touch the black probe (COM) to a USB shield (GND) and the red probe (VΩ) to the 5 V pin; it reads 5.02 V.
  3. For resistance and continuity, ensure the circuit is unpowered and discharged.
  4. For current, break the circuit and move the red lead to the A jack.
  5. Never measure mains voltage without a meter rated CAT III or CAT IV.
- **Why it works:** Voltage is measured in parallel because the meter reads the potential difference between its probes while the circuit is powered; resistance and continuity require the circuit unpowered because the meter injects its own small test voltage; current is measured in series by breaking the circuit and moving the red lead to the A jack; continuity beeps when resistance is below roughly 30 Ω to 50 Ω.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 4.2 Electrical, electronic, and power
- **Example:** Touching the black probe to a USB shield (`GND`) and the red probe to the `5 V` pin on the `V DC` setting reads `5.02 V`.
- **Common mistakes:** Leaving the red probe plugged into the `10 A` current jack and touching it across a battery or outlet, which creates a direct short circuit through the meter.
- **Check yourself:** Should a circuit be powered on or powered off when measuring resistance in ohms? (Powered off)
- **Sources:** Fluke Corporation, "Digital Multimeter Principles", https://www.fluke.com/en-us/learn/blog/electrical/what-is-a-digital-multimeter, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
