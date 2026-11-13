# T15. CMake in Termux: No CMAKE_CXX_COMPILER could be found
- **Problem:** CMake configure fails because no compiler or generator is installed.
- **Symptoms:** `No CMAKE_CXX_COMPILER could be found`, `Could not create named generator Ninja`.
- **Steps:**
  1. Install the toolchain: `pkg install -y clang cmake make` (add `ninja` for -G Ninja).
  2. Delete the old build folder: `rm -rf build`.
  3. Configure again: `cmake -B build` then `cmake --build build -j"$(nproc)"`.
- **Why it works:** CMake caches the failed compiler search in the build folder; a fresh folder searches again.
- **Verify:** `clang --version` prints and `cmake -B build` ends with "Generating done".
- **Sources:** CMake documentation (CMAKE_CXX_COMPILER); Parallel auto-fix rules (compiler, Ninja).
- **Fixed by:** Meridian Family 2.4.3 (from Parallel's fix rules)
- **Used:** UNFILLED
