# How conditionals and boolean logic work in Python
- **Question:** How do if, elif, else, comparison operators, and truthiness work in Python?
- **Also asked as:** How do if, elif, and else work in Python?; What is truthiness in Python?; How do comparison operators and boolean operators work in Python?
- **Answer:** Python uses indentation (4 spaces by convention) rather than curly braces to group code blocks under `if`, `elif`, and `else`. Comparison operators (`==`, `!=`, `<`, `<=`, `>`, `>=`) and membership/identity operators (`in`, `not in`, `is`, `is not`) combine using short-circuit boolean operators `and`, `or`, and `not`. In boolean contexts, empty sequences (`""`, `[]`, `{}`), `0`, `0.0`, `False`, and `None` evaluate as falsy, while non-empty collections and non-zero numbers evaluate as truthy. Always test for `None` using `x is None` rather than `x == None`.
- **Problem:** How `if`, `elif`, `else`, comparison operators, and truthiness control branching in Python.
- **Steps:**
  1. Use indentation (4 spaces by convention) rather than curly braces to group code blocks under `if`, `elif`, and `else`.
  2. Combine comparison operators (`==`, `!=`, `<`, `<=`, `>`, `>=`) and membership/identity operators (`in`, `not in`, `is`, `is not`) using short-circuit boolean operators `and`, `or`, and `not`.
  3. In boolean contexts, empty sequences (`""`, `[]`, `{}`), `0`, `0.0`, `False`, and `None` evaluate as falsy, while non-empty collections and non-zero numbers evaluate as truthy.
  4. Always test for `None` using `x is None` rather than `x == None`.
- **Why it works:** Python uses indentation rather than curly braces to group code blocks, and comparison/membership/identity operators combine with short-circuit boolean operators; falsy values are those listed, and `x is None` is the correct way to test for None.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.3 Full-stack application engineering
- **Example:** `if score >= 90: grade = "A"` followed by `elif score >= 80: grade = "B"` and `else: grade = "C"`.
- **Common mistakes:** Writing `if x == 1 or 2:`—because `2` is always truthy, that condition is always `True`; write `if x in (1, 2):` instead.
- **Check yourself:** What operator should you use in Python to check whether a variable `x` is `None`? (`is`, as in `x is None`)
- **Sources:** Python Software Foundation, "The Python Tutorial — More Control Flow Tools", https://docs.python.org/3/tutorial/controlflow.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
