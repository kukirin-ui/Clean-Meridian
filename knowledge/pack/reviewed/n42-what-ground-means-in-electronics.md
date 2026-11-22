# What ground means in electronics
- **Question:** What does ground (GND) mean in electronics and how is it different from earth safety ground?
- **Also asked as:** what does ground mean in a circuit diagram; difference between ground and earth in electronics; what is protective earth ground
- **Answer:** In electronics, 'ground' (GND) has two meanings: circuit reference ground, a 0 V common return node chosen as the zero-volt baseline from which all other voltages in a battery or DC circuit are measured, which does not need to touch the planet; and protective earth ground, a physical copper wire connected to a metal rod buried in the soil and wired to the metal chassis of mains appliances, providing a low-resistance fault path that trips the circuit breaker instead of electrocuting anyone who touches the case. On a USB cable the black GND wire is the 0 V return path for the 5 V DC supply, while the third round prong on a desktop PC power cord connects the steel case to protective earth.
- **Problem:** What "ground" (GND) means in circuit diagrams and how signal reference ground differs from earth safety ground.
- **Steps:**
  1. Read the card's Explanation: circuit reference ground (0 V) is the common return node chosen as the zero-volt baseline from which all other voltages in a battery or DC circuit are measured; it does not need to touch the physical planet.
  2. Read the card's Explanation: protective earth ground is a physical copper wire connected to a metal rod buried in the soil and wired to the metal chassis of mains appliances; if an internal live wire breaks and touches a metal case, protective earth provides a low-resistance fault path that trips the circuit breaker instead of electrocuting anyone who touches the case.
  3. Use the card's Example: on a USB cable, the black GND wire is the 0 V return path for the 5 V DC supply, whereas the third round prong on a desktop PC power cord connects the steel case to protective earth.
  4. Avoid the card's Common mistakes: do not connect oscilloscope ground clips (which are tied to mains earth) across a non-isolated live component, as this causes a direct short circuit.
  5. Check yourself: confirm that a circuit's reference ground node is assigned the conventional value 0 V.
- **Verify:** Check yourself: what voltage value is assigned by convention to a circuit's reference ground node? (0 V)
- **Why it works:** The card states that circuit reference ground is the common return node chosen as the zero-volt baseline from which all other voltages in a battery or DC circuit are measured, and that protective earth is a physical copper wire connected to a metal rod buried in the soil and wired to the metal chassis of mains appliances, providing a low-resistance fault path that trips the circuit breaker instead of electrocuting anyone who touches the case.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 4.2 Electrical, electronic, and power
- **Example:** On a USB cable, the black `GND` wire is the `0 V` return path for the `5 V` DC supply, whereas the third round prong on a desktop PC power cord connects the steel case to protective earth.
- **Common mistakes:** Connecting oscilloscope ground clips (which are tied to mains earth) across a non-isolated live component, causing a direct short circuit.
- **Check yourself:** What voltage value is assigned by convention to a circuit's reference ground node? (0 V)
- **Sources:** Horowitz, P. and Hill, W., "The Art of Electronics", 3rd ed., Cambridge University Press, 2015, Appendix E.
- **As of:** 2026-11
- **Source check:** no link given; written from the named source, which has not been checked
