# K10. C++: memory from new is never freed
- **Problem:** Every `new` needs a matching `delete` (or `delete[]` for arrays). Without it each call keeps its memory.
- **Symptoms:** Memory use grows the longer the program runs.
- **Steps:**
  1. For arrays use `std::vector<T>`.
  2. For single objects use `std::unique_ptr<T>` (`std::make_unique<T>()`).
  3. If raw `new` must stay: `delete[] p;` on every path out of the function.
- **Why it works:** Containers and smart pointers free their memory by themselves when they go out of scope.
- **Verify:** Build with `-fsanitize=address` and run: no leak report at exit.
- **Tested:** recognised by the code check in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Area:** coding
