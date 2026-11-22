# T25. adb pairing from Termux on the same phone fails or shows "offline"
- **Problem:** Wireless debugging uses two different ports: one for pairing (shown in the pairing pop-up) and one for connecting (shown on the main Wireless debugging screen). Using the pairing port to connect fails.
- **Symptoms:** `failed to connect`, `device offline`, or pairing works once and the connection is refused.
- **Steps:**
  1. `pkg install -y android-tools`.
  2. Developer options > Wireless debugging > "Pair device with pairing code". Keep that pop-up open in split screen with Termux.
  3. `adb pair 127.0.0.1:PAIR_PORT CODE` with the port and code from the pop-up.
  4. `adb connect 127.0.0.1:PORT` with the port from the main Wireless debugging screen.
  5. Wi-Fi must be on (any network, a hotspot is enough).
- **Why it works:** Pairing proves the key once; the connection port is a separate service and changes each time wireless debugging is switched on.
- **Verify:** `adb devices` lists `127.0.0.1:PORT  device`.
- **Tested:** given as forum help and used on a Galaxy S26, Termux, November 2026
- **Sources:** forum answers by termuxSolutions, November 2026; Android developer documentation on wireless debugging
- **Branch:** 5.6 Termux and Android Linux
