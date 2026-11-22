# Read structural drawings
- **Question:** How do I read a structural drawing and find the rebar schedule?
- **Also asked as:** How to read structural drawings; Where is the rebar schedule on a drawing; Rebar schedule location in structural plans
- **Answer:** Open the structural set (foundation, framing, and detail sheets) and look for the title block, which names the drawing set; the rebar schedule is usually a table on the foundation or framing sheet, or in a separate 'Reinforcement Schedule' / 'Bar List' sheet. Read the schedule columns (bar size, length, spacing, count, and note) and cross-check against the detail callouts like 'T5@150' or '4Ø20'.
- **Problem:** The user cannot locate reinforcement details or bar counts, or misreads callouts and misses the schedule tab. symptoms: searching the wrong sheet, confusing size/spacing, missing the legend.
- **Steps:**
  1. Identify the drawing set index and title block to confirm sheet names and scale.
  2. Find the reinforcement schedule table (often titled 'Rebar Schedule', 'Bar Schedule', or 'Reinforcement Schedule') on the foundation or framing sheet.
  3. Read each row: bar size, bar length or bend schedule, spacing, count, and any note or hook detail.
  4. Cross-check a callout on a detail (e.g., '4Ø20 @150') against the schedule row for that member.
  5. Use the legend for symbols, hook types, and material grades.
  6. If no schedule exists, derive counts from the detail and note the assumption.
- **Verify:** The schedule total for a named member matches the count in the detail, and the bar size/spacing in the table matches the callout.
- **Why it works:** The schedule is the consolidated bar list, so matching its totals to on-site callouts confirms you read both the table and the details correctly.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Standard structural drawing set conventions (title block, schedule, and reinforcement callouts)
- **Kind:** fix
- **Branch:** 4.3 Civil, structural, and construction
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
