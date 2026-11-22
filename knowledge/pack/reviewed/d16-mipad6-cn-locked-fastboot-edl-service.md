# D16. China-region Mi Pad 6 locked fastboot loop: authorized stock EDL recovery
- **Status: confirmed-by-asker**
- **Problem:** A China Mi Pad 6 is stuck in fastboot after a mismatched-region locked flash.
- **Symptoms:** Locked bootloader prevents normal corrective flashing.
- **Steps:**
  1. Identify the original China-region hardware and preserve that distinction when requesting recovery.
  2. Do not keep trying a global ROM or relock a mismatched region.
  3. Use an authorized Xiaomi EDL service capable of restoring matching China stock firmware. Normal fastboot access alone does not remove the locked-flash restriction.
  4. Confirm data-loss expectations and the exact matching firmware with the service before proceeding; the post does not provide a do-it-yourself firehose or bypass.
- **Why it works:** Authorized EDL access can restore the matching stock firmware when locked fastboot cannot.
- **Verify:** The tablet boots normally on firmware appropriate for its original region.
- **Proof:** The asker explicitly reported their tablet was recovered through an EDL service. No specific provider, cost or data preservation claim is retained.
- **Sources:**
  - https://xdaforums.com/posts/90777330/
  - https://xdaforums.com/posts/90777267/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90777330/
  - https://xdaforums.com/posts/90777267/
- **Branch:** 5.6 Termux and Android Linux
