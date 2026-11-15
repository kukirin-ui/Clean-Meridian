# How to read and write files in Python
- **Kind:** method
- **Branch:** 5.3 Python programming fundamentals
- **Problem:** You want to read text from a file or write output to a file in Python safely across Linux, Android, and Windows.
- **Steps:**
  1. Import `Path` from `pathlib` (or use `open()`) and always wrap file operations in a `with` context manager.
  2. Read a UTF-8 text file safely:
     `with open("notes.txt", "r", encoding="utf-8") as f: text = f.read()`
  3. Write (overwriting existing contents) using mode `"w"`, or append to the end using mode `"a"`:
     `with open("out.txt", "w", encoding="utf-8") as f: f.write("hello\n")`
  4. For large files, iterate line by line (`for line in f:`) instead of calling `f.read()` so you do not load gigabytes into RAM.
- **Why it works:** The `with` statement guarantees Python closes the file descriptor and flushes write buffers automatically when the block exits, even if an exception occurs.
- **Stop when:** The `with` block exits cleanly and the target file contains your expected UTF-8 text.
- **Common mistakes:** Omitting `encoding="utf-8"` on Windows (where Python may default to a legacy code page and fail on Unicode characters) or opening an existing file in `"w"` mode when you meant `"a"` (append).
- **Sources:** Python Software Foundation, "The Python Tutorial — Reading and Writing Files", https://docs.python.org/3/tutorial/inputoutput.html#reading-and-writing-files, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
- **Area:** coding
