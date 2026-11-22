# What is a SIS and SIL?
- **Question:** What is a safety instrumented system and how is SIL calculated?
- **Also asked as:** What is SIL in process safety?; How is SIL determined?; What is a SIS safety instrumented system?
- **Answer:** A SIS (Safety Instrumented System) is an independent set of sensors, logic solver and final elements that automatically takes a process into a safe state when predefined conditions are met. SIL (Safety Integrity Level) is a risk-based target, not a formula: it is assigned from a risk assessment (e.g. IEC 61511 / IEC 61508) and then achieved by proving the required PFD or PFH through component reliability and proof-test intervals.
- **Problem:** Users want to know what a SIS is and how SIL is calculated, usually to size instruments, write a PFD/PFH target, or justify a proof-test interval.
- **Steps:**
  1. Identify the hazardous scenario and the risk without protection (LOPA or risk graph).
  2. Determine the required SIL (SIL 1, 2 or 3) from the risk reduction needed.
  3. Derive the target PFDavg or PFH for that SIL (e.g. SIL 2: PFDavg 10^-2 to 10^-1).
  4. Select instruments and a logic solver whose proven reliability meets the target.
  5. Set the proof-test interval and MTTF/DU values, then calculate actual PFDavg = (proof-test interval)/2 / (MTTF + proof-test interval) for a 1oo1 channel, or use a appropriate voted architecture formula.
  6. Verify by a SIL verification study and document the proof-test schedule.
  7. Verify: compare calculated PFDavg/PFH against the SIL target and check the proof-test interval against maintenance capability.
  8. Why: SIL is defined by the risk reduction required, and the achievable availability is computed from proof-test interval, MTTF and failure fractions.
- **Verify:** The calculated PFDavg (or PFH) falls inside the band for the assigned SIL, and the proof-test interval is achievable by maintenance.
- **Why it works:** SIL is a risk target; the PFD/PFH math shows whether the chosen hardware and test interval can actually meet that target.
- **How we know:** Written by a model from its own knowledge. Not tested, and its sources were not opened.
- **Sources:** IEC 61508, Functional Safety of E/E/PE Safety-Related Systems; IEC 61511, Functional Safety of Safety Instrumented Systems for the Process Industry Sector
- **Kind:** reference
- **Branch:** 4.4 Chemical, process, industrial, and manufacturing
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
