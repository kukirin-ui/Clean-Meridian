# D35. Moto G55 China: verify an FRP-blocked OEM unlock toggle
- **Question:** How do I verify an FRP-blocked OEM unlock toggle on a Moto G55 China (XT2435-3)?
- **Also asked as:** Moto G55 China OEM unlocking switch crashes; XT2435-3 China ROM Google apps disabled FRP; adb logcat FRP PersistentDataBlock OEM unlock blocked
- **Answer:** The OEM unlocking toggle on a Moto G55 China (XT2435-3) may crash or not retain its state because FRP is active; confirm with `adb logcat -d | grep -iE "FRP|PersistentDataBlock"` and look for `Attempt to update PDB was blocked because FRP is active`. If the legitimate owner's Google services are disabled, enable them with `adb shell pm enable com.google.android.gsf`, `adb shell pm enable com.google.android.gms`, and `adb shell pm enable com.android.vending`, then reboot with `adb reboot`. Connect to Wi-Fi and verify using the same legitimate account previously on the phone, then retry after synchronization; if it belonged to a seller, the seller must resolve the account lock.
- **Problem:** The OEM unlocking switch crashes or does not retain its state; XT2435-3 China ROM may have Google apps disabled while an earlier account still requires verification.
- **Symptoms:** XT2435-3 China ROM may have Google apps disabled while an earlier account still requires verification.
- **Steps:**
  1. With authorized USB debugging capture the failure: `adb logcat -c`
  2. Tap OEM unlocking once on the phone.
  3. Run `adb logcat -d | grep -iE "FRP|PersistentDataBlock"`
  4. Look for `Attempt to update PDB was blocked because FRP is active`; without that message the proposed cause is unconfirmed.
  5. If the legitimate owner's Google services are disabled, run `adb shell pm enable com.google.android.gsf`
  6. Run `adb shell pm enable com.google.android.gms`
  7. Run `adb shell pm enable com.android.vending`
  8. Run `adb reboot`
  9. Connect to Wi-Fi and verify using the same legitimate account previously on the phone, then retry after synchronization.
  10. If it belonged to a seller, the seller must resolve the account lock; this is not an FRP bypass.
- **Verify:** The diagnostic message is gone and the toggle can be changed legitimately. No unlock success is established by this report.
- **Why it works:** Account verification addresses an active FRP restriction rather than trying to force the protected OEM flag.
- **How we know:** Not recorded in the card.
- **Open:** The card's own Proof says the FRP diagnosis and account-verification result were not confirmed by the asker, so the cause remains unconfirmed unless the logcat message appears.
- **Proposed category:** 03-root-roms-recovery; Architect review required before promotion.
- **Proof:** An external Like only; neither the proposed FRP diagnosis nor the account-verification result was confirmed by the asker.
- **Sources:**
  - https://xdaforums.com/posts/90778776/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90778776/
- **Branch:** 5.6 Termux and Android Linux
