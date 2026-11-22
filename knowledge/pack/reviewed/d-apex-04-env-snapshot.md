# D-APEX-04. Environment snapshot for a reproducible bug report
- **Question:** How do I create an environment snapshot for a reproducible bug report on Android/Termux/local AI/phones/PCs?
- **Answer:** Record the environment before reporting a bug: run the snapshot block (date, `uname -a`, `free -h`, `clang --version`, `cmake --version`, `llama-cli --version`, each only if `command -v` succeeds) and save the output to `~/env-snapshot.txt`, then attach that file to the recipe Used note or inbox review.
- **Problem:** A fix cannot be repeated because OS, toolchain, and binary versions were not recorded.
- **Symptoms:** “Works on my phone” with no commit, no `clang --version`, no Android release.
- **Steps:**
  1. Run a snapshot block: date, `uname -a`, `free -h`, `clang --version`, `cmake --version`, `llama-cli --version` (each only if `command -v` succeeds).
  2. Save to `~/env-snapshot.txt`.
  3. Attach that file to the recipe Used note or inbox review.
- **Verify:** File exists and contains a date plus at least one tool version.
- **Why it works:** Reproduction needs the environment, not only the commands.
- **How we know:** Not recorded in the card.
- **Sources:** Local command output; APEX `24_env_snapshot.md`.
- **Fixed by:** APEX bridge draft
- **Used:** UNFILLED
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
