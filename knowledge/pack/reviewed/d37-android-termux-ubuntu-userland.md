# D37. Ubuntu userland beside Android on a Galaxy Tab S8+
- **Question:** How do I run Ubuntu userland on a Galaxy Tab S8+ using Termux without replacing Android or unlocking the tablet?
- **Also asked as:** run Ubuntu on Galaxy Tab S8+; Ubuntu userland on Android Termux; proot-distro ubuntu install
- **Answer:** Install proot-distro in Termux and use it to run an Ubuntu userspace under Android without replacing Android or unlocking the tablet: `pkg install proot-distro`, `proot-distro install ubuntu`, then `proot-distro login ubuntu`. This is an Android-hosted userland, not native Linux, a new kernel, or Ubuntu Touch.
- **Problem:** An Ubuntu shell is wanted without replacing Android or unlocking the tablet.
- **Symptoms:** There is no ready Ubuntu Touch port established for the device in this answer.
- **Steps:**
  1. Use Termux from a trusted F-Droid/GitHub source for this setup.
  2. Install and enter the Ubuntu userland: `pkg install proot-distro`
  3. Install and enter the Ubuntu userland: `proot-distro install ubuntu`
  4. Install and enter the Ubuntu userland: `proot-distro login ubuntu`
  5. Keep the distinction clear: this is an Android-hosted userland, not native Linux, a new kernel, or Ubuntu Touch.
- **Verify:** The Ubuntu shell opens and Android remains available normally.
- **Why it works:** proot-distro runs a Linux userspace under Android without changing boot partitions.
- **How we know:** Not recorded in the card.
- **Open:** The card is unverified: the asker thanked the information but did not report performing these commands, and the separate SM-X800 mainline port was informational, not a confirmed install here. The card notes there is no ready Ubuntu Touch port established for the device in this answer.
- **Proposed category:** 02-termux-android; Architect review required before promotion.
- **Proof:** The asker thanked the information but did not report performing these commands. The separate SM-X800 mainline port was informational, not a confirmed install here.
- **Sources:**
  - https://xdaforums.com/posts/90778054/
  - https://github.com/aaronsb/sm-x800-linux
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90778054/
- **Branch:** 5.6 Termux and Android Linux
