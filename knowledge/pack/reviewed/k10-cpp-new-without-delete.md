# K10. C++: memory from new is never freed
- **Question:** C++: memory from new is never freed — how do I fix a memory leak where new is not deleted?
- **Also asked as:** C++ memory leak new without delete; memory use grows over time C++; how to fix memory leak in C++ program
- **Answer:** Every `new` needs a matching `delete` (or `delete[]` for arrays); without it each call keeps its memory. Prefer `std::vector<T>` for arrays and `std::unique_ptr<T>` (`std::make_unique<T>()`) for single objects, since containers and smart pointers free their memory automatically when they go out of scope. If raw `new` must stay, use `delete[] p;` on every path out of the function.
- **Problem:** Every `new` needs a matching `delete` (or `delete[]` for arrays). Without it each call keeps its memory. Symptoms: memory use grows the longer the program runs.
- **Symptoms:** Memory use grows the longer the program runs.
- **Steps:**
  1. For arrays use `std::vector<T>`.
  2. For single objects use `std::unique_ptr<T>` (`std::make_unique<T>()`).
  3. If raw `new` must stay: `delete[] p;` on every path out of the function.
- **Verify:** Build with `-fsanitize=address` and run: no leak report at exit.
- **Why it works:** Containers and smart pointers free their memory by themselves when they go out of scope.
- **How we know:** Tested: recognised by the code check in the build workspace only (automated tests), not yet on a phone.
- **Sources:** Meridian Family build sessions, October to November 2026
- **Open:** The card says the leak is recognised only by the code check in the build workspace (automated tests), not yet on a phone, so phone-specific verification is not covered.
- **Tested:** recognised by the code check in the build workspace only (automated tests), not yet on a phone
- **Branch:** 5.1 Computer and information sciences
