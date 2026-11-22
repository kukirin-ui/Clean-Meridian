# T21. llama.cpp cannot load a downloaded .gguf (the file is not a model)
- **Problem:** A freshly downloaded `.gguf` fails to load in llama-cli, llama-server or llama-bench.
- **Symptoms:** `failed to load model`, `invalid magic characters`, `gguf_init_from_file: failed to read magic`; the file is a few KB or MB instead of GB.
- **Steps:**
  1. Check the first bytes: `head -c 4 FILE.gguf; echo` must print `GGUF`. HTML or nothing means a web page or a broken download was saved.
  2. Check the size: `ls -lh FILE.gguf` must match the size on the model page.
  3. Download again from the file's direct link (on Hugging Face the `resolve/main/…` link, not the `blob/…` page) and let it finish; `curl -L -C - -o FILE.gguf URL` resumes.
  4. Split models (`-00001-of-0000N.gguf`): keep all parts in one folder and load the first part.
- **Why it works:** Every GGUF file starts with the magic bytes `GGUF`; a saved web page or a cut download does not.
- **Verify:** `head -c 4` prints `GGUF` and the model loads with its layer count in the log.
- **Sources:** ggml GGUF specification (file magic); Hugging Face Hub download docs (resolve URLs).
- **Fixed by:** Meridian Family knowledge pack (draft)
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
