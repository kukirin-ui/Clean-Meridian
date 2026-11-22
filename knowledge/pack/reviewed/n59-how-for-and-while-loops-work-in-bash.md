# How for and while loops work in Bash
- **Kind:** method
- **Branch:** 5.9 Cybersecurity (defense-first, authorized offense)
- **Problem:** You want to loop over files matching a pattern or read a text file line by line in a Bash script.
- **Steps:**
  1. **Loop over files safely using a glob:**
     `for f in *.md; do [[ -e "$f" ]] || continue; echo "Processing $f"; done`
  2. **Loop over a numeric range:**
     `for i in {1..5}; do echo "Attempt $i"; done`
  3. **Read a file line by line without mangling spaces or backslashes:**
     `while IFS= read -r line; do echo "Line: $line"; done < input.txt`
- **Why it works:** Shell globbing (`*.md`) handles filenames with spaces cleanly when `"$f"` is double-quoted, while `IFS= read -r` prevents `read` from stripping leading whitespace or interpreting `\` escapes.
- **Stop when:** Every file or input line is processed cleanly without word-splitting errors.
- **Common mistakes:** Writing `for line in $(cat file.txt)`—which splits lines at every space instead of newlines—instead of `while IFS= read -r line`.
- **Sources:** GNU Bash Reference Manual, "Looping Constructs", https://www.gnu.org/software/bash/manual/bash.html#Looping-Constructs, 2026.
- **As of:** 2026-11
- **Source check:** not confirmed: the site blocks automated browsers, so the link could not be opened on 2026-11-15 (not known to be dead)
