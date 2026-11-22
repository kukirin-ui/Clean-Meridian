# K05. Python: a list or dict as a default argument keeps its contents
- **Question:** How do I fix a Python function where a list or dict default argument keeps its contents across calls?
- **Also asked as:** Python list default argument keeps old values; mutable default argument bug; function default list remembers previous calls
- **Answer:** The default value is created once when the function is defined and shared by every call that omits the argument, so a list or dict keeps its contents across calls. Fix it by using `None` as the default and creating the object inside the function: `def f(items=None):` then `if items is None: items = []`.
- **Problem:** The default value is created once, when the function is defined, and shared by every call that does not pass that argument.
- **Symptoms:** A list "remembers" items from earlier calls; results grow each time the function runs.
- **Steps:**
  1. Use `None` as the default: `def f(items=None):`.
  2. Create the object inside: `if items is None: items = []`.
- **Verify:** Call the function twice with no argument: both results are the same.
- **Why it works:** Defaults are evaluated at definition time, not at call time.
- **How we know:** Tested: recognised by the code check in the build workspace only (automated tests), not yet on a phone
- **Tested:** recognised by the code check in the build workspace only (automated tests), not yet on a phone
- **Sources:** Python documentation: default argument values
- **Branch:** 5.1 Computer and information sciences
