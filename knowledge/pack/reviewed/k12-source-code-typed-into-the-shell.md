# K12. bash: syntax error near unexpected token `(' after pasting code
- **Problem:** Source code (JavaScript, Python, C) was typed or pasted into a shell. The shell tries to read it as shell commands.
- **Symptoms:** `bash: syntax error near unexpected token '('`, `const: command not found`, `#include: command not found`.
- **Steps:**
  1. Save the code in a file with the right ending: `nano app.js`.
  2. Run it with its own tool: `node app.js`, `python app.py`, `clang++ app.cpp -o app && ./app`.
  3. To have it checked, not run: paste it into Diagnose in Parallel.
- **Why it works:** A shell runs commands; a programming language needs its interpreter or compiler.
- **Verify:** The program runs, or the interpreter reports an error in the code itself.
- **Tested:** seen on a Galaxy S26, Termux, November 2026
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.7 Computer networking
