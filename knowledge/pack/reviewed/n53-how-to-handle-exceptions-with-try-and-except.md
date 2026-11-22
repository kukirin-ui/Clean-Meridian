# How to handle exceptions with try and except
- **Question:** How do I handle exceptions with try and except in Python?
- **Also asked as:** how to catch exceptions in Python; try except ValueError FileNotFoundError; handle invalid input missing file network error Python
- **Answer:** Wrap only the specific lines that might fail in a `try:` block and catch the exact expected exception class, e.g. `except ValueError as err:` (or `FileNotFoundError`, `KeyError`, etc.). Optionally add `else:` for code that runs only on success and `finally:` for cleanup that must run regardless of outcome.
- **Problem:** Your Python script crashes on invalid user input, missing files, or network errors and you need to catch and handle expected exceptions cleanly.
- **Steps:**
  1. Place only the specific lines that might fail inside a `try:` block.
  2. Catch the exact expected exception class with `except ValueError as err:` (or `FileNotFoundError`, `KeyError`, etc.).
  3. Optionally add an `else:` block for code that should run only when `try:` succeeded without raising an exception.
  4. Optionally add a `finally:` block for cleanup code that must run regardless of success or failure.
- **Why it works:** Catching specific exception subclasses handles anticipated runtime failures gracefully while still letting unexpected bugs (`SyntaxError`, `KeyboardInterrupt`, `TypeError`) surface clearly.
- **How we know:** Not recorded in the card.
- **Kind:** method
- **Branch:** 5.3 Full-stack application engineering
- **Stop when:** Expected failure inputs produce a helpful message or fallback value instead of an unhandled crash.
- **Common mistakes:** Writing a bare `except:` or `except Exception: pass`, which silently hides real programming bugs and makes `Ctrl+C` harder to catch.
- **Sources:** Python Software Foundation, "The Python Tutorial — Errors and Exceptions", https://docs.python.org/3/tutorial/errors.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
