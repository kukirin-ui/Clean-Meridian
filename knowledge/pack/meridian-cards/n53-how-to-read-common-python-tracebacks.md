# How to read common Python tracebacks
- **Kind:** method
- **Branch:** 5.3 Python programming fundamentals
- **Problem:** Python printed a multi-line `Traceback (most recent call last):` error and you need to locate the root cause quickly.
- **Steps:**
  1. Start at the **very bottom line** first—it states the exact exception type (`KeyError`, `IndexError`, `TypeError`, `AttributeError`) and error message.
  2. Read upward to the **last frame inside your own script** (ignoring third-party library internals above or below unless you passed bad arguments) to find the file path, line number, and offending expression.
  3. Check the immediate line *above* the reported line if Python reports a `SyntaxError` caused by an unclosed `(`, `[`, `{`, or quote.
  4. Inspect the actual values and types right before that line with `print(repr(var), type(var))` or `breakpoint()`.
- **Why it works:** Python prints the call stack from outermost caller at the top down to the exact instruction that raised the exception at the bottom.
- **Stop when:** You identify the line and variable state that triggered the bottom exception message.
- **Common mistakes:** Reading only the top frame of a traceback (which is usually `main()` or a framework entrypoint) instead of reading from the bottom upward.
- **Sources:** Python Software Foundation, "The Python Standard Library — traceback", https://docs.python.org/3/library/traceback.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
- **Area:** coding
