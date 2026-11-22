# K12. bash: syntax error near unexpected token `(' after pasting code
- **Question:** bash: syntax error near unexpected token `(` after pasting code?
- **Also asked as:** bash: syntax error near unexpected token `('; const: command not found; #include: command not found
- **Answer:** The shell is trying to execute source code (JavaScript, Python, or C) as shell commands, which causes a syntax error. Save the code in a file with the correct extension and run it with its own interpreter or compiler: `node app.js`, `python app.py`, or `clang++ app.cpp -o app && ./app`.
- **Problem:** Source code (JavaScript, Python, C) was typed or pasted into a shell. The shell tries to read it as shell commands.
- **Symptoms:** `bash: syntax error near unexpected token '('`, `const: command not found`, `#include: command not found`.
- **Steps:**
  1. Save the code in a file with the right ending: `nano app.js`.
  2. Run it with its own tool: `node app.js`, `python app.py`, `clang++ app.cpp -o app && ./app`.
  3. To have it checked, not run: paste it into Diagnose in Parallel.
- **Verify:** The program runs, or the interpreter reports an error in the code itself.
- **Why it works:** A shell runs commands; a programming language needs its interpreter or compiler.
- **How we know:** Tested: seen on a Galaxy S26, Termux, November 2026
- **Tested:** seen on a Galaxy S26, Termux, November 2026
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.7 Computer networking
