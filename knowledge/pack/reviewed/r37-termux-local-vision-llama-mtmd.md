# R37. Describe screenshots locally on Android: vision model in Termux (llama.cpp mtmd)
- **Question:** How do I describe screenshots locally on Android with a vision model in Termux (llama.cpp mtmd)?
- **Also asked as:** describe screenshots locally on Android with llama.cpp; llama-mtmd-cli image error; SmolVLM2 mmproj missing
- **Answer:** Install llama-cpp from the Termux main repo, then run `llama-mtmd-cli -hf ggml-org/SmolVLM2-2.2B-Instruct-GGUF --image shot.png -p "What's on this screen?"`; the `-hf` flag downloads both the text model and its matching mmproj projector. If GPU memory is low or the GPU backend misbehaves, add `--no-mmproj-offload` to keep the projector on the CPU, and for a weak phone use a smaller model from the same list such as `ggml-org/SmolVLM-256M-Instruct-GGUF` or `SmolVLM-500M-Instruct-GGUF`.
- **Problem:** A text-only GGUF ignores images; multimodal needs a matching mmproj (projector) file as well as the model.
- **Symptoms:** A text-only GGUF ignores images. Multimodal needs a matching mmproj (projector) file as well as the model.
- **Steps:**
  1. `pkg install llama-cpp` (Termux main repo).
  2. `llama-mtmd-cli -hf ggml-org/SmolVLM2-2.2B-Instruct-GGUF --image shot.png -p "What's on this screen?"`. `-hf` downloads both the model and its mmproj.
  3. Low on GPU memory, or the GPU backend misbehaves? Add `--no-mmproj-offload` to keep the projector on the CPU.
  4. Weak phone: use a smaller model from the same list (`ggml-org/SmolVLM-256M-Instruct-GGUF` / `SmolVLM-500M-Instruct-GGUF`).
- **Verify:** The answer describes the actual image contents, and the load log shows the mmproj being loaded.
- **Why it works:** libmtmd pairs the text model with the vision projector. `-hf` fetches the pair from ggml-org's prebuilt multimodal repos.
- **How we know:** Not recorded in the card.
- **Open:** The card does not state which mmproj file pairs with which model beyond the `-hf` prebuilt repos, and does not give a command to verify the mmproj file exists locally.
- **Sources:** llama.cpp docs/multimodal.md (tools, `-hf` model list, `--no-mmproj-offload`); tools/mtmd/README.md; Termux main repo package `llama-cpp` (packages.termux.dev).
- **Fixed by:** R (X Presence & Authority), 2026-11-17
- **Used:** https://x.com/termuxSolutions/status/2122717708584415392
- **Branch:** 5.6 Termux and Android Linux
