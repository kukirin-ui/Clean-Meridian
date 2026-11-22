# Identify a language and script
- **Question:** How do I find out what language a text is, and how do I check its script and encoding?
- **Also asked as:** detect language of text; what script is this text in; check text encoding and language
- **Answer:** Use `langdetect` (or `cld3`) to identify the language, and `file -i` or `chardet`/`charset-normalizer` to identify the script and encoding. For a quick terminal check: `echo 'text' | file -i -` shows the charset, and `python3 -c "import langdetect;print(langdetect.detect('text'))"` prints the language code.
- **Problem:** You have a text file or string and need to know its language, writing system (e.g. Latin, Cyrillic, Arabic, Devanagari), and byte encoding (UTF-8, UTF-16, etc.) before processing it.
- **Steps:**
  1. Run `file -i filename` to see the detected charset and encoding of a file.
  2. Run `python3 -c "import chardet;print(chardet.detect(open('filename','rb').read()))"` for an encoding guess with confidence.
  3. Run `python3 -c "import langdetect;print(langdetect.detect('your text'))"` for the language code (e.g. `en`, `ar`, `hi`).
  4. If the script matters more than the language, inspect the Unicode ranges of the characters (e.g. `python3 -c "print([hex(ord(c)) for c in 'text'][:3])"`) or use `cld3` for script/language detection.
  5. Install packages with `pkg install python` then `pip install langdetect chardet` if missing.
- **Verify:** `file -i` reports something like `text/plain; charset=utf-8`; `langdetect` prints a two-letter ISO 639-1 code; the first few code points fall in the expected Unicode block (e.g. U+0400–U+04FF for Cyrillic).
- **Why it works:** `file` reads byte patterns and matches them to charset tables; langdetect is a port of Google's language-detection library that uses n-gram features; Unicode code points place characters in named blocks.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** The Unicode Standard, Chapter 2 (General Structure) and the Unicode Scripts data (Scripts.txt); Python langdetect documentation
- **Kind:** fix
- **Branch:** 7.4 Languages and linguistics
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
