# D-APEX-03. Disk preflight before GGUF copy or llama.cpp build
- **Question:** How do I check disk space before copying a GGUF or building llama.cpp to avoid 'No space left on device'?
- **Also asked as:** disk full during cmake or llama.cpp build; No space left on device when copying GGUF; check disk space before model copy or build
- **Answer:** The build or GGUF copy fails with `No space left on device` because the volume lacks free space, not because of a bad flag. Run `df -h .` and `df -h "$HOME"`, then compare the available space against the GGUF size or estimated build tree size; if Avail is smaller than the artifact, stop and free space instead of retrying blindly.
- **Problem:** Build or model copy dies mid-way because the volume is full.
- **Symptoms:** `No space left on device` during cmake, compile, or `cp` of a GGUF.
- **Steps:**
  1. `df -h .`
  2. `df -h "$HOME"`
  3. `ls -lh` the GGUF or estimate build tree (often multiple GB)
  4. If Avail is smaller than the artifact, stop and free space.
  5. Do not start the job and retry blindly.
- **Verify:** `df` Avail printed and compared to file size before the job; job either skipped or completed without ENOSPC.
- **Why it works:** Failure is capacity, not a bad flag.
- **How we know:** Not recorded in the card.
- **Sources:** coreutils `df`; APEX `27_disk_preflight.md`.
- **Fixed by:** APEX bridge draft
- **Used:** UNFILLED
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
