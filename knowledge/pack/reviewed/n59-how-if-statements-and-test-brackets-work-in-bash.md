# How if statements and test brackets work in Bash
- **Question:** How do I write if conditions in Bash for files, strings, and numbers using [[ ... ]] and (( ... ))?
- **Also asked as:** how to write if conditions in bash for files strings and numbers; bash if [[ ... ]] and (( ... )) syntax; bash test brackets -f -d -e -z -n == !=
- **Answer:** In Bash, `if` tests the exit status of a command, most commonly `[[ ... ]]` for strings and files or `(( ... ))` for integer arithmetic. Use `-f "$path"` for a regular file, `-d "$path"` for a directory, `-e "$path"` for any path, `-z "$str"` for empty, `-n "$str"` for non-empty, `==`/`!=` for strings, and `(( a > b ))` with `<`, `<=`, `==`, `>=`, `>` for numbers. Spaces inside the brackets (`[[ condition ]]`) are mandatory.
- **Problem:** How to write `if` conditions in Bash for files, strings, and numbers using `[[ ... ]]` and `(( ... ))`.
- **Steps:**
  1. Use `[[ ... ]]` for strings and files, or `(( ... ))` for integer arithmetic.
  2. Use `-f "$path"` for a regular file, `-d "$path"` for a directory, and `-e "$path"` for any path.
  3. Use `-z "$str"` for empty, `-n "$str"` for non-empty, `==` and `!=` for strings.
  4. Use `(( a > b ))` with `<`, `<=`, `==`, `>=`, `>` for arithmetic tests.
  5. Ensure spaces inside the brackets: `[[ condition ]]`.
  6. Example: `if [[ -f "$config" ]]; then echo "Found"; else echo "Missing"; fi` checks whether `$config` exists as a regular file.
- **Verify:** Which Bash test flag checks whether a path exists and is a directory? (`-d`)
- **Why it works:** Bash `if` tests the exit status of a command, so `[[ ... ]]` and `(( ... ))` are used as the condition; the test flags `-f`, `-d`, `-e`, `-z`, `-n` and the string operators `==`/`!=` are the standard Bash conditional expressions, and arithmetic inside `(( ... ))` uses standard comparison operators rather than `-lt`/`-gt`.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.9 Cybersecurity (defense-first, authorized offense)
- **Example:** `if [[ -f "$config" ]]; then echo "Found"; else echo "Missing"; fi` checks whether `$config` exists as a regular file.
- **Common mistakes:** Using `>` inside single brackets `[ $a > $b ]` (which creates a file named `$b` via output redirection instead of comparing numbers) or omitting spaces around `[[` and `]]`.
- **Check yourself:** Which Bash test flag checks whether a path exists and is a directory? (`-d`)
- **Sources:** GNU Bash Reference Manual, "Conditional Constructs" and "Bash Conditional Expressions", https://www.gnu.org/software/bash/manual/bash.html#Bash-Conditional-Expressions, 2026.
- **As of:** 2026-11
- **Source check:** not confirmed: the site blocks automated browsers, so the link could not be opened on 2026-11-15 (not known to be dead)
