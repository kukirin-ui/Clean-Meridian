# How functions and scope work in Python
- **Question:** How do Python functions work with arguments, return values, and local vs global scope?
- **Also asked as:** how do Python functions work with local and global scope; what is the LEGB rule in Python; why does a function return None if there is no return statement
- **Answer:** Define a function with `def name(param1, param2=default):` and send results back with `return value`; a function without `return` returns `None`. Variables assigned inside a function live in its local scope and disappear when the function exits, and Python resolves names using the LEGB rule (Local, Enclosing, Global, Built-in). Pass positional arguments, keyword arguments (`func(b=2, a=1)`), `*args` for extra positional values, and `**kwargs` for extra keyword pairs.
- **Problem:** How to define reusable Python functions, pass arguments, return values, and understand local vs global scope.
- **Steps:**
  1. Define a function with `def name(param1, param2=default):`.
  2. Send results back to the caller with `return value`; a function without `return` returns `None`.
  3. Remember that variables assigned inside a function live in its local scope and disappear when the function exits.
  4. Use the LEGB rule (Local, Enclosing, Global, Built-in) to resolve names.
  5. Pass positional arguments, keyword arguments (`func(b=2, a=1)`), `*args` for extra positional values, and `**kwargs` for extra keyword pairs.
- **Verify:** What value does a Python function return if execution reaches the end without hitting a `return` statement? (`None`)
- **Why it works:** Functions are defined with `def name(param1, param2=default):` and send results back to the caller with `return value`; a function without `return` returns `None`. Variables assigned inside a function live in its local scope and disappear when the function exits; Python resolves names using the LEGB rule (Local, Enclosing, Global, Built-in). Functions can accept positional arguments, keyword arguments (`func(b=2, a=1)`), `*args` for extra positional values, and `**kwargs` for extra keyword pairs.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.3 Full-stack application engineering
- **Example:** `def clamp(val, low=0, high=100): return max(low, min(high, val))` returns `100` when called as `clamp(150)`.
- **Common mistakes:** Using a mutable object like `def add_item(x, items=[]):` as a default argument—Python evaluates default arguments once at function definition, sharing that single list across all calls; use `items=None` instead.
- **Check yourself:** What value does a Python function return if execution reaches the end without hitting a `return` statement? (`None`)
- **Sources:** Python Software Foundation, "The Python Tutorial — Defining Functions", https://docs.python.org/3/tutorial/controlflow.html#defining-functions, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
