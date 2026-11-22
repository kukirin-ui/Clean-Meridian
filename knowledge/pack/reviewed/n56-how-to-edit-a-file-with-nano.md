# How to edit a file with nano
- **Question:** How do I edit a file with nano in Termux on Android?
- **Also asked as:** how to edit a file in Termux; nano save exit; edit config file with nano on Android
- **Answer:** Install nano with `pkg install nano` if it is missing, then open or create the file with `nano config.txt`. Edit with arrow keys, save with `Ctrl+O` (confirm with Enter), and exit with `Ctrl+X`.
- **Problem:** You want to create or edit a configuration file or script in Termux using the `nano` terminal editor.
- **Steps:**
  1. Install `nano` if it is not already present: `pkg install nano`.
  2. Open or create the file: `nano config.txt`.
  3. Type or edit your text using arrow keys (or Termux's on-screen extra keys row).
  4. Save changes: press `Ctrl+O` (or `Volume Down + O`), confirm the filename with Enter.
  5. Exit `nano`: press `Ctrl+X` (or `Volume Down + X`).
- **Verify:** `nano` exits back to the `$` prompt and `cat config.txt` shows your saved edits.
- **Why it works:** `nano` displays keyboard shortcuts at the bottom of the screen (`^O` means `Ctrl+O`) and writes buffer contents directly to disk without modal keybindings.
- **How we know:** Not recorded in the card.
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Stop when:** `nano` exits back to the `$` prompt and `cat config.txt` shows your saved edits.
- **Common mistakes:** Pressing `Ctrl+Z` instead of `Ctrl+X`, which suspends `nano` in the background instead of closing it (type `fg` to return and exit properly).
- **Sources:** GNU nano Documentation, "Command Manual", https://www.nano-editor.org/dist/latest/nano.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
