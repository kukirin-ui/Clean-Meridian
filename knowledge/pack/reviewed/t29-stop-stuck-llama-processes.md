# T29. llama processes keep running after the window is closed
- **Problem:** A model server or benchmark started in the background keeps its memory until it is stopped.
- **Symptoms:** The phone stays hot; the next model fails to load for lack of memory.
- **Steps:**
  1. `pkill -f llama` stops them; `pkill -9 -f llama` if one does not react.
  2. Check: `pgrep -a llama` prints nothing.
  3. Before a benchmark, a reboot gives the cleanest start.
- **Why it works:** Closing a window does not end background processes.
- **Verify:** `pgrep -a llama` prints nothing and `free -h` shows the memory back.
- **Tested:** given for a Galaxy S26, Termux, November 2026
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
