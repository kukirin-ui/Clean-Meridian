# R05. Method: start a kernel port from the stock configuration
- **Problem:** A kernel built from a guessed configuration fails in ways that are hard to tell from real bugs.
- **Symptoms:** A port to a phone whose maker published no source.
- **Steps:**
  1. Take the configuration out of the stock kernel (IKCONFIG): `scripts/extract-ikconfig boot.img > stock.config`.
  2. Use it unchanged as the defconfig. Remove Windows line endings if the file passed through one: `tr -d "\r"`.
  3. Prove it is the same: `cmp defconfig stock.config`.
  4. Change one thing at a time from there, and keep a boot backup before every flash.
- **Why it works:** The stock configuration is the one known to work on that hardware.
- **Verify:** `cmp` prints nothing.
- **Tested:** done for the Gree G3S; that kernel boots on the device
- **Sources:** Gree G3S (G0335D) kernel job, November 2026
- **Branch:** 5.6 Termux and Android Linux
