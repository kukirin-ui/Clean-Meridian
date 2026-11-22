# D33. APatch: exclude a banking app from root modifications
- **Question:** How do I exclude a banking app from root modifications in APatch?
- **Also asked as:** APatch exclude banking app from root; Zygisk Next Enforce DenyList disable; APatch Exclude modifications not found
- **Answer:** In APatch > Superuser select the target app, deny it root and enable Exclude modifications; then in Zygisk Next disable Enforce DenyList if that option exists, reboot and test the app. Root hiding is not a guarantee of Play Integrity or bank compatibility.
- **Problem:** An APatch user cannot find per-module root hiding settings; Zygisk modules do not each expose an app-selection UI.
- **Symptoms:** Zygisk modules do not each expose an app-selection UI.
- **Steps:**
  1. In APatch > Superuser select the target app, deny it root and enable Exclude modifications.
  2. In Zygisk Next disable Enforce DenyList if that option exists, as described in the referenced setup.
  3. Reboot and test the app. If clearing app data, preserve account/recovery access first.
  4. Root hiding is not a guarantee of Play Integrity or bank compatibility. This card does not supply or recommend third-party attestation credentials.
- **Verify:** The specific app launches and completes its normal operation; do not equate a checker verdict with universal compatibility.
- **Why it works:** The app exclusion is configured in APatch rather than in every Zygisk module.
- **How we know:** Not recorded in the card.
- **Open:** The card says Zygisk modules do not each expose an app-selection UI, and the fix relies on APatch's app exclusion rather than per-module settings. The card notes the asker thanked the explanation but reported no successful application test, so the fix is unverified.
- **Proposed category:** 03-root-roms-recovery; Architect review required before promotion.
- **Proof:** The asker thanked the explanation but reported no successful application test.
- **Sources:**
  - https://xdaforums.com/posts/90778961/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90778961/
- **Branch:** 5.6 Termux and Android Linux
