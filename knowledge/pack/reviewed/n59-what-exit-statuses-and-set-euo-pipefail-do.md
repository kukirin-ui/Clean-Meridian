# What exit statuses and set -euo pipefail do
- **Question:** What exit statuses and set -euo pipefail do?
- **Also asked as:** what does set -euo pipefail do; how do shell commands report success or failure; what is exit status 0 vs non-zero
- **Answer:** Every Unix command returns an integer exit status from 0 to 255, stored in `$?`; 0 means success and any non-zero value (1–255) means failure. By default Bash continues executing after a command fails, but placing `set -euo pipefail` at the top of a script enables three safeguards: `-e` exits immediately when a command returns non-zero, `-u` treats unset variables as errors instead of empty strings, and `-o pipefail` makes a pipeline fail if any command in it fails, not just the final one.
- **Problem:** How shell commands report success or failure via exit codes and how `set -euo pipefail` stops scripts on silent errors.
- **Steps:**
  1. Every Unix command returns an integer exit status from 0 to 255 when it finishes, stored in `$?`.
  2. By convention, 0 means success and any non-zero value (1–255) means failure.
  3. By default, Bash continues executing subsequent lines even after a command fails.
  4. Place `set -euo pipefail` at the top of a script to enable three safeguards: `-e` exits immediately when a command returns non-zero, `-u` treats unset variables as errors instead of empty strings, and `-o pipefail` makes a pipeline fail if any command in it fails, not just the final one.
  5. With `set -euo pipefail`, if `cd /missing/dir` fails, the script halts immediately instead of running `rm -rf *` in the wrong folder.
- **Verify:** What numeric exit status indicates that a Linux command succeeded? (0)
- **Why it works:** Exit statuses are integers from 0 to 255 stored in `$?`, with 0 meaning success and non-zero meaning failure; `set -euo pipefail` adds three safeguards that stop script execution on non-zero exits, unset variables, and failing pipeline members.
- **How we know:** Not recorded in the card.
- **Open:** The card notes the GNU Bash Reference Manual link could not be opened on 2026-11-15 (site blocks automated browsers), so the source is not confirmed. The card does not say what to do when a command's non-zero exit is expected under `set -e` beyond mentioning `|| true` as a common fix; the exact form is not given.
- **Kind:** reference
- **Branch:** 5.9 Cybersecurity (defense-first, authorized offense)
- **Example:** With `set -euo pipefail`, if `cd /missing/dir` fails, the script halts immediately instead of running `rm -rf *` in the wrong folder.
- **Common mistakes:** Confusing exit status `0` (true/success in shell) with `0` (false in Python/C), or forgetting to append `|| true` to a command whose non-zero exit is expected under `set -e`.
- **Check yourself:** What numeric exit status indicates that a Linux command succeeded? (`0`)
- **Sources:** GNU Bash Reference Manual, "Exit Status" and "The Set Builtin", https://www.gnu.org/software/bash/manual/bash.html#The-Set-Builtin, 2026.
- **As of:** 2026-11
- **Source check:** not confirmed: the site blocks automated browsers, so the link could not be opened on 2026-11-15 (not known to be dead)
