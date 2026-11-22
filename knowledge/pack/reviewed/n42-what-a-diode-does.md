# What a diode does
- **Question:** What does a diode do and how does it control current direction?
- **Also asked as:** what does a diode do; diode anode cathode direction; 1N4007 reverse battery protection
- **Answer:** A diode is a two-terminal semiconductor component (anode and cathode) that allows current to flow easily in one direction and blocks it in the opposite direction. When forward-biased (anode more positive than cathode), a standard silicon diode conducts once the voltage across it exceeds its forward voltage drop of roughly 0.6 V to 0.7 V (or 0.2 V to 0.3 V for a Schottky diode); when reverse-biased, it blocks current up to its maximum reverse breakdown voltage. Connect it so the cathode (the painted stripe on the package) is at the lower potential, and do not exceed its maximum forward current rating in amperes.
- **Problem:** What an electronic diode is and how it controls current direction in a circuit.
- **Steps:**
  1. Identify the diode as a two-terminal semiconductor component with an anode and a cathode.
  2. Connect the anode to the more positive potential and the cathode to the lower potential so it is forward-biased.
  3. When forward-biased, allow current to flow once the voltage across it exceeds its forward voltage drop of roughly 0.6 V to 0.7 V for a standard silicon diode, or 0.2 V to 0.3 V for a Schottky diode.
  4. When reverse-biased, leave it blocking current up to its maximum reverse breakdown voltage.
  5. Do not exceed its maximum forward current rating in amperes.
  6. For reverse-battery protection, place a `1N4007` silicon diode in series with the 12 V DC input so it blocks current if the battery is connected backward, while dropping about `0.7 V` during normal operation.
- **Why it works:** A diode is a two-terminal semiconductor component (anode and cathode) that allows electric current to flow easily in one direction and blocks it in the opposite direction; when forward-biased (anode more positive than cathode), a standard silicon diode conducts once the voltage across it exceeds its forward voltage drop of roughly 0.6 V to 0.7 V (or 0.2 V to 0.3 V for a Schottky diode), and when reverse-biased it blocks current up to its maximum reverse breakdown voltage.
- **How we know:** Not recorded in the card.
- **Open:** The card does not give a specific forward-current rating value, so the exact ampere limit for a given diode must be checked against its datasheet.
- **Kind:** reference
- **Branch:** 4.2 Electrical, electronic, and power
- **Example:** Placing a `1N4007` silicon diode in series with a 12 V DC input blocks current if a user accidentally connects the battery backward, while dropping about `0.7 V` during normal operation.
- **Common mistakes:** Connecting a diode backward (the striped band on the package marks the cathode/negative side), or exceeding its maximum forward current rating in amperes.
- **Check yourself:** Which terminal does the painted stripe on a standard diode package mark? (The cathode)
- **Sources:** Horowitz, P. and Hill, W., "The Art of Electronics", 3rd ed., Cambridge University Press, 2015, Chapter 1.
- **As of:** 2026-11
- **Source check:** no link given; written from the named source, which has not been checked
