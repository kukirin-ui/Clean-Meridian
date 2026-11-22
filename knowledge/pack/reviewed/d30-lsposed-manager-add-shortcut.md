# D30. LSPosed manager missing icon: recreate its launcher shortcut
- **Status: unverified, liked/thanked only**
- **Proposed category:** 03-root-roms-recovery; Architect review required before promotion.
- **Problem:** The LSPosed manager icon disappears while its module remains installed.
- **Symptoms:** The module Action button can still open its embedded manager.
- **Steps:**
  1. Open the installed manager through the module's Action button.
  2. In the manager's Settings choose **Add shortcut**.
  3. If the Action button is also missing, the post's alternative is dialing `*#*#5776733#*#*`.
  4. Do not install a second framework copy just to restore an icon. Major framework updates and bootloop recovery are separate tasks.
- **Why it works:** The launcher entry is a shortcut; losing it need not mean the framework is absent.
- **Verify:** The restored launcher shortcut opens the existing manager.
- **Proof:** The asker thanked the explanation; no explicit result after recreating the shortcut was supplied.
- **Sources:**
  - https://xdaforums.com/posts/90780390/
  - https://github.com/JingMatrix/Vector/releases
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90780390/
- **Branch:** 5.6 Termux and Android Linux
