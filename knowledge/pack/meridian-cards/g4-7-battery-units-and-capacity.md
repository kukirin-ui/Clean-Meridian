# Battery units and capacity
- **Question:** What do battery percentage, mAh, and Wh actually mean, and why can't I compare them directly?
- **Also asked as:** What is the difference between mAh and Wh?; Why does my phone show 80% but only 4 hours of battery?; How do I calculate battery capacity in watt-hours?
- **Answer:** Battery percentage is a rough state-of-charge indicator set by the phone's software, not a physical unit. mAh (milliampere-hour) measures charge capacity at a given current, while Wh (watt-hour) measures energy, so Wh = mAh × voltage ÷ 1000. You cannot compare mAh and Wh directly because they describe different quantities; a 3000 mAh cell at 3.7 V is about 11.1 Wh.
- **Problem:** The user sees different numbers (percentage, mAh, Wh) and assumes they should match or be interchangeable, which leads to wrong estimates of runtime or mismatched charger/battery specs.
- **Symptoms:** Percentage jumps but runtime does not; two batteries with the same mAh give different runtimes; a charger label and battery label appear incompatible.
- **Steps:**
  1. Identify the cell voltage (e.g., 3.7 V for a typical Li-ion cell, 3.8 V for some, 1.5 V for AA).
  2. Convert mAh to Wh with Wh = mAh × V / 1000.
  3. Convert Wh to mAh with mAh = Wh × 1000 / V.
  4. Estimate runtime by dividing the battery's Wh by the device's average power draw in watts (hours = Wh / W).
- **Verify:** Multiply mAh by voltage and divide by 1000 to get Wh, then divide Wh by average watts to get hours. If the numbers match, the conversion is correct.
- **Why it works:** Wh is energy, mAh is charge; energy depends on voltage, so the same mAh at different voltages stores different energy and lasts different amounts of time.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** UNFILLED
- **Kind:** reference
- **Branch:** 4.7 Energy, sustainability, and resource systems
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
