# How to read common Python tracebacks
- **Question:** How do I read a Python traceback to find the root cause?
- **Also asked as:** how to read a Python traceback; Python Traceback (most recent call last) error meaning; locate root cause in Python error stack
- **Answer:** Read the traceback from the very bottom line first: it states the exact exception type and error message. Then read upward to the last frame inside your own script to find the file path, line number, and offending expression. If Python reports a SyntaxError caused by an unclosed (, [, {, or quote, check the immediate line above the reported line, and inspect the actual values and types right before that line with `print(repr(var), type(var))` or `breakpoint()`.
- **Problem:** Python printed a multi-line `Traceback (most recent call last):` error and you need to locate the root cause quickly.
- **Steps:**
  1. Start at the **very bottom line** first—it states the exact exception type (`KeyError`, `IndexError`, `TypeError`, `AttributeError`) and error message.
  2. Read upward to the **last frame inside your own script** (ignoring third-party library internals above or below unless you passed bad arguments) to find the file path, line number, and offending expression.
  3. Check the immediate line *above* the reported line if Python reports a `SyntaxError` caused by an unclosed `(`, `[`, `{`, or quote.
  4. Inspect the actual values and types right before that line with `print(repr(var), type(var))` or `breakpoint()`.
- **Why it works:** Python prints the call stack from outermost caller at the top down to the exact instruction that raised the exception at the bottom.
- **How we know:** Not recorded in the card.
- **Kind:** method
- **Branch:** 5.3 Full-stack application engineering
- **Stop when:** You identify the line and variable state that triggered the bottom exception message.
- **Common mistakes:** Reading only the top frame of a traceback (which is usually `main()` or a framework entrypoint) instead of reading from the bottom upward.
- **Sources:** Python Software Foundation, "The Python Standard Library — traceback", https://docs.python.org/3/library/traceback.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
