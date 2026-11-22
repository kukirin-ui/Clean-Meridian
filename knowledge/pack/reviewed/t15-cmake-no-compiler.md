# T15. CMake in Termux: No CMAKE_CXX_COMPILER could be found
- **Question:** How do I fix 'No CMAKE_CXX_COMPILER could be found' in Termux when running CMake?
- **Also asked as:** No CMAKE_CXX_COMPILER could be found in Termux; Could not create named generator Ninja; cmake -B build fails: no compiler or generator installed
- **Answer:** Install the toolchain with `pkg install -y clang cmake make` (add `ninja` for -G Ninja), delete the old build folder with `rm -rf build`, then configure again with `cmake -B build` and build with `cmake --build build -j"$(nproc)"`. CMake caches the failed compiler search in the build folder, so a fresh folder searches again.
- **Problem:** CMake configure fails because no compiler or generator is installed.
- **Symptoms:** `No CMAKE_CXX_COMPILER could be found`, `Could not create named generator Ninja`.
- **Steps:**
  1. Install the toolchain: `pkg install -y clang cmake make` (add `ninja` for -G Ninja).
  2. Delete the old build folder: `rm -rf build`.
  3. Configure again: `cmake -B build` then `cmake --build build -j"$(nproc)"`.
- **Verify:** `clang --version` prints and `cmake -B build` ends with "Generating done".
- **Why it works:** CMake caches the failed compiler search in the build folder; a fresh folder searches again.
- **How we know:** Fixed by: Meridian Family 2.4.3 (from Parallel's fix rules); Used: UNFILLED
- **Sources:** CMake documentation (CMAKE_CXX_COMPILER); Parallel auto-fix rules (compiler, Ninja).
- **Fixed by:** Meridian Family 2.4.3 (from Parallel's fix rules)
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
