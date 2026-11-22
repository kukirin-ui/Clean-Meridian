# What lists, tuples, dicts, and sets are in Python
- **Question:** What are lists, tuples, dicts, and sets in Python and when should I use each?
- **Also asked as:** difference between list tuple dict set in python; what is a set in python; why does {} create a dict not a set
- **Answer:** In Python, `list` (`[1, 2, 3]`) is an ordered, mutable sequence allowing duplicates; `tuple` (`(1, 2, 3)`) is an ordered, immutable sequence; `dict` (`{"host": "1.1.1.1", "port": 53}`) maps unique hashable keys to values with fast `O(1)` average lookup while preserving insertion order; `set` (`{"a", "b"}`) is an unordered collection of unique hashable elements supporting fast membership testing (`x in s`) and mathematical set operations (`|`, `&`, `-`). Use a `dict` to look up a user's email by username (`users["alen"]`) and a `set` (`set(items)`) to remove duplicate entries from a list. Note that `{}` creates an empty `dict`, whereas `set()` creates an empty set.
- **Problem:** How Python's four built-in collection types differ and when to choose each.
- **Steps:**
  1. Use a `dict` to look up a user's email by username (`users["alen"]`).
  2. Use a `set` (`set(items)`) to remove duplicate entries from a list.
  3. Remember that `{}` creates an empty `dict`, whereas `set()` creates an empty set.
- **Why it works:** The card explains each type's ordering, mutability, uniqueness, and lookup properties, and gives the `{}` vs `set()` distinction as a common mistake.
- **How we know:** Not recorded in the card.
- **Open:** The card does not state which of list/tuple/dict/set is fastest, so no ranking is claimed.
- **Kind:** reference
- **Branch:** 5.3 Full-stack application engineering
- **Example:** Use a `dict` to look up a user's email by username (`users["alen"]`), and a `set` (`set(items)`) to remove duplicate entries from a list.
- **Common mistakes:** Writing `{}` expecting an empty `set`—`{}` creates an empty `dict`, whereas `set()` creates an empty set.
- **Check yourself:** Which built-in Python collection stores unique elements with fast `O(1)` membership lookup and no duplicate values? (`set`)
- **Sources:** Python Software Foundation, "The Python Tutorial — Data Structures", https://docs.python.org/3/tutorial/datastructures.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
