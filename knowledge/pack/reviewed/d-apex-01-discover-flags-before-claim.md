# D-APEX-01. Discover llama.cpp flags before claiming a build or run line
- **Problem:** A command uses CMake or CLI flags that do not exist on this commit, so the build or run fails or silently stays on CPU.
- **Symptoms:** `Unknown argument`, CMake option ignored, or GPU layers stay 0 after a “Vulkan” build.
- **Steps:**
  1. Record commit: `git rev-parse HEAD`.
  2. Discover build options from this tree: `grep -n GGML_VULKAN CMakeLists.txt` or `cmake -S . -B /tmp/b -L | grep -i vulkan`.
  3. Build only with an option that appeared.
  4. For the binary: `./llama-cli --help | head` and use only listed flags.
  5. Confirm offload in the load log (see R19) before claiming GPU.
- **Why it works:** Flag names change between commits. Help and CMake cache are authoritative for this tree.
- **Verify:** The exact flag used appears in `--help` or CMake output; load log matches the claim.
- **Sources:** This llama.cpp tree `--help` / CMakeLists; APEX `19_llama_vulkan_verifiable.md` (method only).
- **Fixed by:** APEX bridge draft (not yet measured on device in this card)
- **Used:** UNFILLED — promote after one real discovery log is attached
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
