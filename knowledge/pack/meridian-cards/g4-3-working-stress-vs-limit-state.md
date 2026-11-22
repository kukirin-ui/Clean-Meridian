# Working stress vs limit state
- **Question:** What is the difference between working stress and limit state design, and which one does my local code use?
- **Also asked as:** working stress vs limit state design difference; what is working stress method vs limit state method; which design method does my local code use
- **Answer:** Working stress design (WSD) sizes members using allowable stresses with a factor of safety applied to material strengths; limit state design (LSD) sizes members using characteristic material strengths with partial safety factors on loads and resistance, and checks that the structure does not reach a limit state (collapse, excessive deflection, or cracking). In most modern civil and structural codes (e.g. Eurocode, IS 456, ACI, BS 8110), the current code uses limit state design; older codes and some textbooks still present working stress design. Check your local code's clause on 'design method' or 'design philosophy' to confirm.
- **Problem:** The user is comparing two design philosophies and needs to know which one their local code requires for structural calculations.
- **Steps:**
  1. Identify the code and edition your project follows (e.g. IS 456:2000, Eurocode, ACI 318).
  2. Look for the section on 'design philosophy' or 'design method' — WSD is usually an older/alternative method; LSD is the default in modern codes.
  3. For concrete, check whether the code gives a 'working stress' clause or only 'limit state' clauses.
  4. For steel, check whether the code uses IS 800 (limit state) or the older working stress clause.
  5. If unsure, ask the project engineer or the local authority's standard specifications.
- **Verify:** Confirm by locating the relevant clause in the code and checking whether partial safety factors (γf, γm) and load combinations appear — their presence means limit state design; absence of them and use of allowable stress means working stress design.
- **Why it works:** Codes state their design philosophy explicitly in the introduction or scope; the presence of partial safety factors and load combinations is the defining feature of limit state design.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** IS 456:2000 Plain and Reinforced Concrete — Code of Practice; Eurocode 0: Basis of Structural Design
- **Kind:** reference
- **Branch:** 4.3 Civil, structural, and construction
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
