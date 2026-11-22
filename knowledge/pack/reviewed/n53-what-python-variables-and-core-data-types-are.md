# What Python variables and core data types are
- **Question:** What Python variables and core data types are?
- **Also asked as:** What are Python's built-in scalar data types?; How do Python variables bind names to values?; What does input() return in Python?
- **Answer:** A Python variable is a name bound to an object in memory using `=`; Python is dynamically typed so you do not declare types upfront, but every object has a strict runtime type checked via `type(x)`. The core scalar types are `int` (arbitrary-precision integers like `42`), `float` (64-bit IEEE 754 numbers like `3.14`), `str` (immutable Unicode text like `"hello"`), `bool` (`True` or `False`), and `NoneType` (`None`). Convert between types explicitly with `int()`, `float()`, `str()`, and `bool()`.
- **Problem:** How Python variables bind names to values and what Python's built-in scalar data types are.
- **Steps:**
  1. In Python, a variable is a name bound to an object in memory using `=`.
  2. Remember that Python is dynamically typed, so you do not declare types upfront, though every object has a strict runtime type checked via `type(x)`.
  3. Use the core scalar types: `int` (arbitrary-precision integers like `42`), `float` (64-bit IEEE 754 floating-point numbers like `3.14`), `str` (immutable Unicode text sequences like `"hello"`), `bool` (`True` or `False`), and `NoneType` (`None`, representing the absence of a value).
  4. Convert between types explicitly with `int()`, `float()`, `str()`, and `bool()`.
- **Verify:** What data type does Python's `input()` function always return? (`str`)
- **Why it works:** Python binds names to objects at assignment time with `=`, and because it is dynamically typed the type is determined at runtime and can be inspected with `type(x)`; the scalar types listed are the built-in ones, and explicit conversion functions handle type changes.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.3 Full-stack application engineering
- **Example:** `count = 5` creates an `int`, `price = 19.99` creates a `float`, and `f"{count} items cost ${price}"` formats them into a `str`.
- **Common mistakes:** Using `=` (assignment) instead of `==` (equality comparison), or forgetting that `input()` always returns a `str` that must be converted with `int()` before arithmetic.
- **Check yourself:** What data type does Python's `input()` function always return? (`str`)
- **Sources:** Python Software Foundation, "The Python Tutorial — An Informal Introduction to Python", https://docs.python.org/3/tutorial/introduction.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
