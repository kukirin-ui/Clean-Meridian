# K09. C and C++: a loop with <= writes one element too many
- **Problem:** An array of N elements has indexes 0 to N-1. `for (i = 0; i <= N; i++)` also writes index N, which is outside it.
- **Symptoms:** Random crashes or corrupted values near the array; AddressSanitizer: heap-buffer-overflow.
- **Steps:**
  1. Use `<`: `for (int i = 0; i < N; i++)`.
  2. In C++ prefer `std::vector` with `.at(i)` or a range-for loop.
- **Why it works:** Writing outside an array changes whatever lies next to it.
- **Verify:** Build with `-fsanitize=address` and run: no overflow report.
- **Tested:** recognised by the code check in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.1 Computer and information sciences
