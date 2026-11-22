# D-APEX-04. Environment snapshot for a reproducible bug report
- **Problem:** A fix cannot be repeated because OS, toolchain, and binary versions were not recorded.
- **Symptoms:** “Works on my phone” with no commit, no `clang --version`, no Android release.
- **Steps:**
  1. Run a snapshot block: date, `uname -a`, `free -h`, `clang --version`, `cmake --version`, `llama-cli --version` (each only if `command -v` succeeds).
  2. Save to `~/env-snapshot.txt`.
  3. Attach that file to the recipe Used note or inbox review.
- **Why it works:** Reproduction needs the environment, not only the commands.
- **Verify:** File exists and contains a date plus at least one tool version.
- **Sources:** Local command output; APEX `24_env_snapshot.md`.
- **Fixed by:** APEX bridge draft
- **Used:** UNFILLED
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
