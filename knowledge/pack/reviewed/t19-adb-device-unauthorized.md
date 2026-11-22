# T19. adb devices shows "unauthorized"
- **Question:** adb devices shows unauthorized on my phone?
- **Also asked as:** adb devices unauthorized; device unauthorized adb; allow usb debugging prompt not showing
- **Answer:** The phone's adbd rejected the host because the user has not approved the RSA key on the device. Unlock the phone and allow USB debugging (or the wireless debugging prompt), or if no prompt appears run `adb kill-server`, then `adb devices` again and reconnect the cable or wireless connection; if still unauthorized, go to Developer options > Revoke USB debugging authorizations, reconnect, and allow again. For wireless debugging the device must be paired first (Meridian: Core > Pair, card M01).
- **Problem:** adb sees the phone but refuses every command.
- **Symptoms:** `adb devices` lists the serial with `unauthorized`; `error: device unauthorized`.
- **Steps:**
  1. Unlock the phone and look for "Allow USB debugging?" (or the wireless debugging prompt); tap Allow, optionally "Always allow from this computer".
  2. No prompt: `adb kill-server`, then `adb devices` again, and reconnect the cable or the wireless connection.
  3. Still none: Developer options > Revoke USB debugging authorizations, then connect again and allow.
  4. Over wireless debugging the device must be paired first (Meridian: Core > Pair, card M01).
- **Verify:** `adb devices` shows the serial with `device`.
- **Why it works:** adbd only accepts a host whose RSA key the user has approved on the phone.
- **How we know:** Fixed by: Meridian Family knowledge pack (draft); Used: UNFILLED
- **Sources:** Android developers, "Android Debug Bridge (adb)": connect to a device, RSA key authorization.
- **Fixed by:** Meridian Family knowledge pack (draft)
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
