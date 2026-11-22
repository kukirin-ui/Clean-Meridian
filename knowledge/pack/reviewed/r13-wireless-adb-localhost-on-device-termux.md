# R13. Wireless ADB to localhost on the phone (Termux, no PC)
- **Problem:** You need `adb shell` on the same Android device (phantom-process toggles, package installs) without a computer.
- **Symptoms:** Guides say "pair with a PC"; wireless debugging looks unreachable from Termux.
- **Steps:**
  1. `pkg install android-tools`
  2. Settings → Developer options → Wireless debugging → **Pair device with pairing code**. Note the pairing port and the six-digit code.
  3. In Termux (split-screen helps): `adb pair localhost:PORT CODE`
  4. Back on the Wireless debugging screen, note the **connection** port (different from the pairing port): `adb connect localhost:PORT`
  5. Confirm with `adb devices`. Run your shell commands. Turn wireless debugging off when finished.
- **Why it works:** Wireless debugging exposes an ADB daemon on a localhost TCP port; Termux on the same device can reach `127.0.0.1` without USB.
- **Verify:** `adb devices` shows `localhost:PORT device`, and `adb shell echo ok` prints `ok`.
- **Sources:** Android developer docs — Wireless debugging; Termux `android-tools` package.
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2117853021614829590 ; https://x.com/termuxSolutions/status/2117228416562802704
- **Branch:** 5.6 Termux and Android Linux
