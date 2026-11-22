# R13. Wireless ADB to localhost on the phone (Termux, no PC)
- **Question:** How do I use wireless ADB to localhost on the phone from Termux without a PC?
- **Also asked as:** adb pair localhost:PORT CODE Termux; wireless debugging unreachable from Termux; adb connect localhost:PORT Termux phone
- **Answer:** Wireless debugging exposes an ADB daemon on a localhost TCP port, so Termux on the same device can reach 127.0.0.1 without USB. Install android-tools, pair with the pairing code and port, then connect using the separate connection port and confirm with adb devices.
- **Problem:** You need adb shell on the same Android device without a computer; guides say pair with a PC and wireless debugging looks unreachable from Termux.
- **Symptoms:** Guides say "pair with a PC"; wireless debugging looks unreachable from Termux.
- **Steps:**
  1. pkg install android-tools
  2. Settings → Developer options → Wireless debugging → Pair device with pairing code. Note the pairing port and the six-digit code.
  3. In Termux (split-screen helps): adb pair localhost:PORT CODE
  4. Back on the Wireless debugging screen, note the connection port (different from the pairing port): adb connect localhost:PORT
  5. Confirm with adb devices. Run your shell commands. Turn wireless debugging off when finished.
- **Verify:** adb devices shows localhost:PORT device, and adb shell echo ok prints ok.
- **Why it works:** Wireless debugging exposes an ADB daemon on a localhost TCP port; Termux on the same device can reach 127.0.0.1 without USB.
- **How we know:** Fixed by termuxSolutions (X Presence); Used: https://x.com/termuxSolutions/status/2117853021614829590 ; https://x.com/termuxSolutions/status/2117228416562802704
- **Sources:** Android developer docs — Wireless debugging; Termux `android-tools` package.
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2117853021614829590 ; https://x.com/termuxSolutions/status/2117228416562802704
- **Branch:** 5.6 Termux and Android Linux
