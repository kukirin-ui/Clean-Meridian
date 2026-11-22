# D-APEX-01. Discover llama.cpp flags before claiming a build or run line
- **Question:** What llama.cpp flags exist on this commit before I claim a build or run line?
- **Also asked as:** what flags does this llama.cpp commit support; Unknown argument llama.cpp; CMake option ignored llama.cpp
- **Answer:** Check the commit's actual flags before building or running: record the commit with `git rev-parse HEAD`, then discover build options from this tree with `grep -n GGML_VULKAN CMakeLists.txt` or `cmake -S . -B /tmp/b -L | grep -i vulkan`, and use only options that appeared. For the binary, run `./llama-cli --help | head` and use only the listed flags, then confirm offload in the load log before claiming GPU.
- **Problem:** A command uses CMake or CLI flags that do not exist on this commit, so the build or run fails or silently stays on CPU.
- **Symptoms:** `Unknown argument`, CMake option ignored, or GPU layers stay 0 after a "Vulkan" build.
- **Steps:**
  1. Record commit: `git rev-parse HEAD`.
  2. Discover build options from this tree: `grep -n GGML_VULKAN CMakeLists.txt` or `cmake -S . -B /tmp/b -L | grep -i vulkan`.
  3. Build only with an option that appeared.
  4. For the binary: `./llama-cli --help | head` and use only listed flags.
  5. Confirm offload in the load log (see R19) before claiming GPU.
- **Verify:** The exact flag used appears in `--help` or CMake output; load log matches the claim.
- **Why it works:** Flag names change between commits. Help and CMake cache are authoritative for this tree.
- **How we know:** Not recorded in the card.
- **Open:** The card says GPU layers stay 0 after a "Vulkan" build, but does not say how to read the load log or what R19 contains. The card's Fixed by and Used lines are not measured on device, so the flag discovery has not been verified on a real build/run.
- **Sources:** This llama.cpp tree `--help` / CMakeLists; APEX `19_llama_vulkan_verifiable.md` (method only).
- **Fixed by:** APEX bridge draft (not yet measured on device in this card)
- **Used:** UNFILLED — promote after one real discovery log is attached
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
