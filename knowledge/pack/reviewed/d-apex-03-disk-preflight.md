# D-APEX-03. Disk preflight before GGUF copy or llama.cpp build
- **Problem:** Build or model copy dies mid-way because the volume is full.
- **Symptoms:** `No space left on device` during cmake, compile, or `cp` of a GGUF.
- **Steps:**
  1. `df -h .` and `df -h "$HOME"`
  2. `ls -lh` the GGUF or estimate build tree (often multiple GB).
  3. If Avail is smaller than the artifact, stop and free space.
  4. Do not start the job and retry blindly.
- **Why it works:** Failure is capacity, not a bad flag.
- **Verify:** `df` Avail printed and compared to file size before the job; job either skipped or completed without ENOSPC.
- **Sources:** coreutils `df`; APEX `27_disk_preflight.md`.
- **Fixed by:** APEX bridge draft
- **Used:** UNFILLED
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
