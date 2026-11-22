# D-APEX-02. Detect shell before bash, zsh, or fish syntax
- **Question:** Detect shell before bash, zsh, or fish syntax?
- **Also asked as:** detect shell before bash zsh fish syntax; set: -e: invalid option; command not found on set -l
- **Answer:** Check the installed shell with `echo "$SHELL"` and `command -v bash; command -v zsh; command -v fish`, then write the script for that shell: emit POSIX/`sh` first, emit `set -euo pipefail` only for bash/zsh, and emit fish `set -l` only if `command -v fish` succeeded. For Termux scripts, use shebang `#!/data/data/com.termux/files/usr/bin/bash` when that path exists (`command -v bash`).
- **Problem:** A snippet uses fish or zsh syntax on Termux bash (or the reverse), so the script exits immediately.
- **Steps:**
  1. `echo "$SHELL"`
  2. `command -v bash; command -v zsh; command -v fish`
  3. Emit POSIX/`sh` first.
  4. Emit `set -euo pipefail` only for bash/zsh.
  5. Emit fish `set -l` only if `command -v fish` succeeded.
  6. Termux scripts: shebang `#!/data/data/com.termux/files/usr/bin/bash` when that path exists (`command -v bash`).
- **Verify:** Version line of the shell you targeted is printed; snippet runs in that shell.
- **Why it works:** Dialect is a property of the installed shell, not of the request.
- **How we know:** Not recorded in the card.
- **Sources:** Shell `--version` on device; APEX `36_shells_bash_zsh_fish.md`.
- **Fixed by:** APEX bridge draft
- **Used:** UNFILLED
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
