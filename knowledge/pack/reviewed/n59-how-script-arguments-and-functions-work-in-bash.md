# How script arguments and functions work in Bash
- **Question:** How do I read command-line arguments and define functions in a Bash script?
- **Also asked as:** how do I access script arguments in bash; what does $1 $2 $@ $# mean in a bash script; how do bash functions receive arguments
- **Answer:** Bash stores command-line arguments as positional parameters: `$0` is the script name, `$1`, `$2`, ... are the arguments, `$#` is the count, and `"$@"` expands all arguments as separate quoted strings. Inside a shell function, `$1`, `$2` refer to the function's own arguments, and you should use `local` (e.g. `local target="$1"`) so function variables do not overwrite script-wide variables.
- **Problem:** How a Bash script reads command-line arguments (`$1`, `$@`, `$#`) and defines reusable shell functions.
- **Steps:**
  1. Run the script with arguments, e.g. `./deploy.sh prod 8080`.
  2. Use `$0` for the script name, `$1` for the first argument, `$2` for the second, `$#` for the argument count, and `"$@"` to expand all arguments as separate quoted strings.
  3. Define a shell function, e.g. `greet() { local user="${1:?missing name}"; echo "Hello, $user"; }`.
  4. Inside the function, use `local` for its own variables, e.g. `local target="$1"`, so function variables do not overwrite script-wide variables.
- **Verify:** Which special Bash variable holds the number of positional arguments passed to a script or function? (`$#`)
- **Why it works:** Bash populates positional parameters when a script is run, and shell functions follow the same positional parameter rules inside their body; `local` keeps function variables scoped so they do not overwrite script-wide variables.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.9 Cybersecurity (defense-first, authorized offense)
- **Example:** `greet() { local user="${1:?missing name}"; echo "Hello, $user"; }` prints an error and exits if `$1` is omitted, otherwise prints `Hello, <name>`.
- **Common mistakes:** Using unquoted `$*` instead of quoted `"$@"`, which collapses multi-word arguments into separate broken words.
- **Check yourself:** Which special Bash variable holds the number of positional arguments passed to a script or function? (`$#`)
- **Sources:** GNU Bash Reference Manual, "Positional Parameters" and "Shell Functions", https://www.gnu.org/software/bash/manual/bash.html#Special-Parameters, 2026.
- **As of:** 2026-11
- **Source check:** not confirmed: the site blocks automated browsers, so the link could not be opened on 2026-11-15 (not known to be dead)
