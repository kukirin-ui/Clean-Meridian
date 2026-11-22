# What an LED needs to light safely
- **Question:** What resistor value and polarity does an LED need to light safely?
- **Also asked as:** What resistor value is needed for a 3.0 V white LED at 20 mA on a 5 V supply?; Why does my LED burn out when connected directly to a 5 V or 9 V battery?; What is the correct polarity and series resistor for an LED?
- **Answer:** An LED needs correct polarity and a current-limiting resistor because it is a semiconductor diode with almost no internal resistance once its forward voltage threshold is reached, so connecting it directly across a voltage source above that threshold causes runaway current that destroys it immediately. Calculate the series resistor with `R = (V_supply - V_LED) / I_LED`, keeping standard 5 mm indicator LEDs at 10 mA to 20 mA (0.01 A to 0.02 A). For example, a `2.0 V` red LED at `15 mA` (`0.015 A`) from a `5 V` supply needs `R = (5 V - 2.0 V) / 0.015 A = 200 Ω`, so use a standard `220 Ω` resistor.
- **Problem:** Connecting an LED directly across a voltage source above its forward voltage causes runaway current that destroys it immediately; inserting it backward keeps it dark.
- **Symptoms:** LED burns out immediately when connected directly to a 5 V or 9 V battery without a resistor; LED stays dark when inserted backward.
- **Steps:**
  1. Identify the LED's forward voltage: about 1.8 V to 2.2 V for red/yellow LEDs and 3.0 V to 3.4 V for blue/white LEDs.
  2. Identify the supply voltage `V_supply`.
  3. Identify the desired LED current `I_LED`, keeping standard 5 mm indicator LEDs at 10 mA to 20 mA (0.01 A to 0.02 A).
  4. Calculate the series resistor with `R = (V_supply - V_LED) / I_LED`.
  5. Use the calculated value, choosing a standard resistor value closest to it; for example, a `2.0 V` red LED at `15 mA` (`0.015 A`) from a `5 V` supply gives `R = (5 V - 2.0 V) / 0.015 A = 200 Ω`, so use a standard `220 Ω` resistor.
  6. Wire the resistor in series with the LED, connecting the anode (longer leg) to the supply through the resistor and the cathode (shorter leg, flat edge on rim) to ground.
  7. Verify polarity: the LED must be forward-biased, or it will stay dark.
- **Verify:** Check yourself: a 3.0 V white LED at 20 mA on a 5 V supply needs `(5 - 3) / 0.02 = 100 Ω`.
- **Why it works:** An LED is a semiconductor diode that emits light when forward current flows from its anode (longer leg) to its cathode (shorter leg, flat edge on rim); unlike a filament bulb, it has almost no internal resistance once its forward voltage threshold is reached, so a series resistor calculated by `R = (V_supply - V_LED) / I_LED` limits the current to the safe 10 mA to 20 mA range for standard 5 mm indicator LEDs.
- **How we know:** Not recorded in the card.
- **Open:** The card does not state which supply voltage or LED type applies to a given circuit; use the LED's forward voltage (about 1.8 V to 2.2 V for red/yellow, 3.0 V to 3.4 V for blue/white) and the desired current (10 mA to 20 mA for 5 mm indicators).
- **Kind:** reference
- **Branch:** 4.2 Electrical, electronic, and power
- **Example:** To run a `2.0 V` red LED at `15 mA` (`0.015 A`) from a `5 V` supply: `R = (5 V - 2.0 V) / 0.015 A = 200 Ω` (use a standard `220 Ω` resistor).
- **Common mistakes:** Connecting a bare LED directly to a 5 V or 9 V battery without a resistor, or inserting it backward so it stays dark.
- **Check yourself:** What resistor value is needed for a 3.0 V white LED at 20 mA on a 5 V supply? (`(5 - 3) / 0.02 = 100 Ω`)
- **Sources:** Horowitz, P. and Hill, W., "The Art of Electronics", 3rd ed., Cambridge University Press, 2015, Chapter 1.
- **As of:** 2026-11
- **Source check:** no link given; written from the named source, which has not been checked
