# How for and while loops work in Python
- **Question:** How do for and while loops work in Python?
- **Also asked as:** how do for and while loops work in python; what does enumerate do in python; why does modifying a list while iterating skip items
- **Answer:** A `for` loop iterates directly over items of any iterable such as a list, str, dict, file lines, or `range(start, stop, step)`, so you avoid manual index bugs; use `enumerate(items)` when you need both the index and the item, and `zip(a, b)` to iterate over two sequences in parallel. A `while` loop repeats as long as a boolean condition remains `True`. Inside either loop, `break` exits the loop immediately, and `continue` skips the rest of the current iteration and jumps to the next pass. Example: `for idx, name in enumerate(["alice", "bob"], start=1): print(idx, name)` prints `1 alice` and `2 bob`.
- **Problem:** How `for` loops, `while` loops, `range()`, `enumerate()`, `break`, and `continue` repeat actions in Python.
- **Steps:**
  1. Use a `for` loop to iterate directly over items of any iterable such as a list, str, dict, file lines, or `range(start, stop, step)`.
  2. Use `enumerate(items)` when you need both the index and the item, and `zip(a, b)` to iterate over two sequences in parallel.
  3. Use a `while` loop to repeat as long as a boolean condition remains `True`.
  4. Inside either loop, use `break` to exit the loop immediately, and `continue` to skip the rest of the current iteration and jump to the next pass.
  5. If modifying a list while iterating over that exact same list in a `for` loop skips items, iterate over a copy (`items[:]`) or build a new list instead.
  6. Run `for idx, name in enumerate(["alice", "bob"], start=1): print(idx, name)` to see it print `1 alice` and `2 bob`.
- **Why it works:** A `for` loop iterates directly over items of any iterable, avoiding manual index bugs; `enumerate(items)` yields `(index, value)` pairs; `while` repeats while the boolean condition stays `True`; `break` exits immediately and `continue` skips the rest of the current iteration and jumps to the next pass.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.3 Full-stack application engineering
- **Example:** `for idx, name in enumerate(["alice", "bob"], start=1): print(idx, name)` prints `1 alice` and `2 bob`.
- **Common mistakes:** Modifying a list (adding or removing elements) while iterating over that exact same list in a `for` loop, which skips items; iterate over a copy (`items[:]`) or build a new list instead.
- **Check yourself:** Which built-in function yields `(index, value)` pairs during a `for` loop? (`enumerate()`)
- **Sources:** Python Software Foundation, "The Python Reference Manual — Compound statements", https://docs.python.org/3/reference/compound_stmts.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
