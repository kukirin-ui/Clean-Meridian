# D30. LSPosed manager missing icon: recreate its launcher shortcut
- **Question:** How do I restore the LSPosed manager launcher icon if it is missing?
- **Also asked as:** LSPosed manager icon missing; LSPosed manager shortcut missing; LSPosed manager launcher icon disappeared
- **Answer:** The LSPosed manager icon disappears because its launcher shortcut is missing, not because the framework is absent. Open the installed manager through the module's Action button, go to Settings and choose Add shortcut to recreate the launcher entry; if the Action button is also missing, dial `*#*#5776733#*#*` as an alternative. Do not install a second framework copy just to restore an icon.
- **Problem:** The LSPosed manager icon disappears while its module remains installed.
- **Symptoms:** The module Action button can still open its embedded manager.
- **Steps:**
  1. Open the installed manager through the module's Action button.
  2. In the manager's Settings choose Add shortcut.
  3. If the Action button is also missing, the post's alternative is dialing `*#*#5776733#*#*`.
  4. Do not install a second framework copy just to restore an icon. Major framework updates and bootloop recovery are separate tasks.
- **Verify:** The restored launcher shortcut opens the existing manager.
- **Why it works:** The launcher entry is a shortcut; losing it need not mean the framework is absent.
- **How we know:** Fixed by: termuxSolutions (XDA); Used: https://xdaforums.com/posts/90780390/; Proof: the asker thanked the explanation; no explicit result after recreating the shortcut was supplied.
- **Open:** The card's proof is only that the asker thanked the explanation; no explicit result after recreating the shortcut was supplied, so the fix is unverified.
- **Proposed category:** 03-root-roms-recovery; Architect review required before promotion.
- **Proof:** The asker thanked the explanation; no explicit result after recreating the shortcut was supplied.
- **Sources:**
  - https://xdaforums.com/posts/90780390/
  - https://github.com/JingMatrix/Vector/releases
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90780390/
- **Branch:** 5.6 Termux and Android Linux
