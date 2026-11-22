# K05. Python: a list or dict as a default argument keeps its contents
- **Problem:** The default value is created once, when the function is defined, and shared by every call that does not pass that argument.
- **Symptoms:** A list "remembers" items from earlier calls; results grow each time the function runs.
- **Steps:**
  1. Use `None` as the default: `def f(items=None):`.
  2. Create the object inside: `if items is None: items = []`.
- **Why it works:** Defaults are evaluated at definition time, not at call time.
- **Verify:** Call the function twice with no argument: both results are the same.
- **Tested:** recognised by the code check in the build workspace only (automated tests), not yet on a phone
- **Sources:** Python documentation: default argument values
- **Branch:** 5.1 Computer and information sciences
