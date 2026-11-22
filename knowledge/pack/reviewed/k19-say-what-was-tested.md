# K19. Method: say what was tested and what was not
- **Problem:** "All tests pass" after running a part of them hides the failures in the rest.
- **Symptoms:** A change is reported as safe, and something unrelated is found broken later.
- **Steps:**
  1. Run the whole suite before saying it passes.
  2. If only a part ran, name the part and list what did not run.
  3. Separate three things in every report: tested here, tested on the device, not tested.
- **Why it works:** A report is only useful if its reader knows what it rests on.
- **Verify:** The report lists each of the three groups, even when one is empty.
- **Tested:** rule adopted after a wrong "all passed" in this project
- **Sources:** Meridian Family working rules, November 2026
- **Branch:** 13.2 Learning and mastery
