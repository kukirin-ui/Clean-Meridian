# D35. Moto G55 China: verify an FRP-blocked OEM unlock toggle
- **Status: unverified, liked/thanked only**
- **Proposed category:** 03-root-roms-recovery; Architect review required before promotion.
- **Problem:** The OEM unlocking switch crashes or does not retain its state.
- **Symptoms:** XT2435-3 China ROM may have Google apps disabled while an earlier account still requires verification.
- **Steps:**
  1. With authorized USB debugging capture the failure:
     ```sh
     adb logcat -c
     # Tap OEM unlocking once on the phone.
     adb logcat -d | grep -iE "FRP|PersistentDataBlock"
     ```
  2. Look for `Attempt to update PDB was blocked because FRP is active`; without that message the proposed cause is unconfirmed.
  3. If the legitimate owner's Google services are disabled, the proposed restore commands are:
     ```sh
     adb shell pm enable com.google.android.gsf
     adb shell pm enable com.google.android.gms
     adb shell pm enable com.android.vending
     adb reboot
     ```
  4. Connect to Wi-Fi and verify using the **same legitimate account previously on the phone**, then retry after synchronization. If it belonged to a seller, the seller must resolve the account lock; this is not an FRP bypass.
- **Why it works:** Account verification addresses an active FRP restriction rather than trying to force the protected OEM flag.
- **Verify:** The diagnostic message is gone and the toggle can be changed legitimately. No unlock success is established by this report.
- **Proof:** An external Like only; neither the proposed FRP diagnosis nor the account-verification result was confirmed by the asker.
- **Sources:**
  - https://xdaforums.com/posts/90778776/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90778776/
- **Branch:** 5.6 Termux and Android Linux
