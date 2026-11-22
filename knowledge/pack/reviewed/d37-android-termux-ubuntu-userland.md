# D37. Ubuntu userland beside Android on a Galaxy Tab S8+
- **Status: unverified, liked/thanked only**
- **Proposed category:** 02-termux-android; Architect review required before promotion.
- **Problem:** An Ubuntu shell is wanted without replacing Android or unlocking the tablet.
- **Symptoms:** There is no ready Ubuntu Touch port established for the device in this answer.
- **Steps:**
  1. Use Termux from a trusted F-Droid/GitHub source for this setup.
  2. Install and enter the Ubuntu userland:
     ```sh
     pkg install proot-distro
     proot-distro install ubuntu
     proot-distro login ubuntu
     ```
  3. Keep the distinction clear: this is an Android-hosted userland, not native Linux, a new kernel, or Ubuntu Touch.
- **Why it works:** proot-distro runs a Linux userspace under Android without changing boot partitions.
- **Verify:** The Ubuntu shell opens and Android remains available normally.
- **Proof:** The asker thanked the information but did not report performing these commands. The separate SM-X800 mainline port was informational, not a confirmed install here.
- **Sources:**
  - https://xdaforums.com/posts/90778054/
  - https://github.com/aaronsb/sm-x800-linux
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90778054/
- **Branch:** 5.6 Termux and Android Linux
