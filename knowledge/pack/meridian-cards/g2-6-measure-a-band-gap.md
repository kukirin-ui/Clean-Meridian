# Measure a band gap
- **Question:** How do I measure the band gap of a thin film or powder on a phone-friendly lab bench?
- **Also asked as:** measure band gap of a thin film; band gap measurement UV-Vis; how to measure band gap of semiconductor
- **Answer:** Use UV-Vis diffuse reflectance spectroscopy with a Kubelka-Munk conversion, then extract the band gap from a Tauc plot. On a phone-friendly bench, a portable/USB spectrometer plus an integrating sphere or a white reference plate (BaSO4 or PTFE) is the practical setup; a phone camera with a light source and a reflectance accessory can give a rough estimate but is far less accurate.
- **Problem:** You want the optical band gap (Eg) of a thin film or powder, but a standard lab spectrophotometer is not available, so you need a phone-friendly method. Symptoms: no clear absorption edge, no Tauc plot, or a value that changes with film thickness/particle size.
- **Symptoms:** No clear absorption edge in the raw reflectance, non-linear Tauc plot, or Eg values that vary strongly with sample preparation.
- **Steps:**
  1. Measure a baseline/white reference spectrum of the integrating sphere or reference pellet (e.g. BaSO4 or PTFE) under identical conditions.
  2. Measure the sample's diffuse reflectance spectrum R(lambda) over the relevant range (typically ~300-800 nm or wider).
  3. Convert reflectance to a pseudo-absorbance with the Kubelka-Munk function F(R) = (1-R)^2/(2R).
  4. For each photon energy hv, plot F(R) raised to the power n versus hv, where n = 2 for direct allowed transitions and n = 1/2 for indirect transitions.
  5. Fit the linear region above the absorption edge and extrapolate to the x-axis; the intercept is the band gap Eg.
  6. For powders, pelletize with a non-absorbing binder (e.g. BaSO4 or polyethylene) to get a flat, scattering-only sample.
  7. For thin films, normalize for thickness/roughness and cross-check with a known standard (e.g. SiO2, TiO2) to validate the setup.
  8. verify
  9. Check that the Tauc plot shows a clear, linear region and that the extrapolated intercept matches a literature value for a control sample of known Eg; repeat with a fresh white reference to confirm baseline stability.
  10. why
  11. The Kubelka-Munk function converts scattering reflectance into an absorption-like quantity F(R) that is proportional to the absorption coefficient, and the Tauc relation (F(R)*h)^1/n vs h yields a straight line whose x-intercept is Eg by definition of the direct/indirect transition edge.
  12. sources
  13. Kubelka-Munk theory for diffuse reflectance; Tauc plot method for optical band gaps
- **Verify:** Re-measure the white reference and confirm the baseline is flat; overlay the sample and reference spectra; confirm the Tauc plot has a linear region and that the intercept matches a known standard.
- **Why it works:** Kubelka-Munk converts scattering reflectance into an absorption-like quantity, and the Tauc relation makes the band edge a linear extrapolation, so the intercept is the band gap.
- **How we know:** Written by a model from its own knowledge. Not tested, and its sources were not opened.
- **Sources:** Kubelka-Munk theory for diffuse reflectance spectroscopy; Tauc plot method for extracting optical band gaps from absorption or reflectance data
- **Kind:** fix
- **Branch:** 2.6 Materials science and nanoscience
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
