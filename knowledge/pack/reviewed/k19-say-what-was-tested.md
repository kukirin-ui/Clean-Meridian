# K19. Method: say what was tested and what was not
- **Question:** How do I know what was actually tested when running tests?
- **Answer:** A report that says "all tests pass" after running only part of the suite hides failures in the rest. Run the whole suite before claiming it passes, and if only a part ran, name that part and list what did not run.
- **Problem:** A change is reported as safe, and something unrelated is found broken later.
- **Symptoms:** A change is reported as safe, and something unrelated is found broken later.
- **Steps:**
  1. Run the whole suite before saying it passes.
  2. If only a part ran, name the part and list what did not run.
  3. Separate three things in every report: tested here, tested on the device, not tested.
- **Verify:** The report lists each of the three groups, even when one is empty.
- **Why it works:** A report is only useful if its reader knows what it rests on.
- **How we know:** Tested: rule adopted after a wrong "all passed" in this project
- **Tested:** rule adopted after a wrong "all passed" in this project
- **Sources:** Meridian Family working rules, November 2026
- **Branch:** 13.2 Learning and mastery
