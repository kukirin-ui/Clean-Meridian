# D33. APatch: exclude a banking app from root modifications
- **Status: unverified, liked/thanked only**
- **Proposed category:** 03-root-roms-recovery; Architect review required before promotion.
- **Problem:** An APatch user cannot find per-module root hiding settings.
- **Symptoms:** Zygisk modules do not each expose an app-selection UI.
- **Steps:**
  1. In APatch > Superuser select the target app, deny it root and enable **Exclude modifications**.
  2. In Zygisk Next disable Enforce DenyList if that option exists, as described in the referenced setup.
  3. Reboot and test the app. If clearing app data, preserve account/recovery access first.
  4. Root hiding is not a guarantee of Play Integrity or bank compatibility. This card does not supply or recommend third-party attestation credentials.
- **Why it works:** The app exclusion is configured in APatch rather than in every Zygisk module.
- **Verify:** The specific app launches and completes its normal operation; do not equate a checker verdict with universal compatibility.
- **Proof:** The asker thanked the explanation but reported no successful application test.
- **Sources:**
  - https://xdaforums.com/posts/90778961/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90778961/
- **Branch:** 5.6 Termux and Android Linux
