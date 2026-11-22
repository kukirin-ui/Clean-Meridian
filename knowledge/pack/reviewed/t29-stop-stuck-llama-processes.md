# T29. llama processes keep running after the window is closed
- **Question:** How do I stop llama processes that keep running after the window is closed in Termux?
- **Also asked as:** llama processes keep running after closing window; Termux llama server still running after closing terminal; model server background process not stopping
- **Answer:** A model server or benchmark started in the background keeps its memory until it is stopped, so closing the window does not end it. Run `pkill -f llama` to stop the processes, or `pkill -9 -f llama` if one does not react, then confirm with `pgrep -a llama` printing nothing; before a benchmark, a reboot gives the cleanest start.
- **Problem:** A model server or benchmark started in the background keeps its memory until it is stopped. The phone stays hot; the next model fails to load for lack of memory.
- **Symptoms:** The phone stays hot; the next model fails to load for lack of memory.
- **Steps:**
  1. `pkill -f llama` stops them; `pkill -9 -f llama` if one does not react.
  2. Check: `pgrep -a llama` prints nothing.
  3. Before a benchmark, a reboot gives the cleanest start.
- **Verify:** `pgrep -a llama` prints nothing and `free -h` shows the memory back.
- **Why it works:** Closing a window does not end background processes.
- **How we know:** Tested: given for a Galaxy S26, Termux, November 2026
- **Tested:** given for a Galaxy S26, Termux, November 2026
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
