# Band gap basics
- **Question:** What is a band gap, and why does it decide whether a material is a metal, semiconductor or insulator?
- **Also asked as:** What is a band gap in physics; Why do semiconductors conduct but metals don't?; How does band gap determine if a material is a metal or insulator
- **Answer:** A band gap is the energy range between the top of the valence band (filled with electrons) and the bottom of the conduction band (empty at low temperature). If the gap is zero or tiny, electrons need almost no energy to jump into the conduction band, so the material is a metal. If the gap is small enough (roughly 0.1–2 eV) to be crossed by thermal or optical energy, it is a semiconductor; if it is large (typically above ~3–4 eV), electrons cannot be excited across it, so it is an insulator.
- **Problem:** A user wants to understand why the same atoms can form a metal, a semiconductor or an insulator, and how the band gap value maps onto conductivity. Symptoms: confusion about why diamond is an insulator while silicon is a semiconductor, or why graphene is a semimetal.
- **Steps:**
  1. Recall the two-band picture: valence band (filled) and conduction band (empty), separated by the gap Eg.
  2. Check the size of Eg: Eg = 0 (or overlapping bands) → metal; Eg about 0.1–3 eV → semiconductor (wide-gap ones such as GaN, 3.4 eV, go higher); Eg above about 4 eV → insulator.
  3. For a semiconductor, note that at room temperature thermal energy kT ≈ 0.025 eV can excite some electrons across a small gap, giving partial conduction; a larger gap gives far fewer carriers.
  4. Verify with a worked example: silicon Eg ≈ 1.1 eV (semiconductor), diamond Eg ≈ 5.5 eV (insulator), copper Eg = 0 (metal).
  5. Common mistake: treating the gap as a fixed atomic property — it is set by the whole crystal's band structure, not by a single atom.
- **Verify:** Compare the material's known Eg to the thresholds (0 → metal, about 0.1–3 eV → semiconductor, above about 4 eV → insulator) and check the conductivity type against the prediction.
- **Why it works:** Band filling and the size of the forbidden energy range directly determine whether electrons can reach conducting states at the available energy, which is exactly what classifies the material.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Kittel, Introduction to Solid State Physics, 8th edition, Chapter 7 (Energy Bands)
- **Kind:** reference
- **Branch:** 2.6 Materials science and nanoscience
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
