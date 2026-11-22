# T25. adb pairing from Termux on the same phone fails or shows "offline"
- **Question:** How do I fix adb pairing from Termux on the same phone failing or showing offline?
- **Also asked as:** adb pair fails with failed to connect; adb pair device offline; adb connect wrong port wireless debugging
- **Answer:** Wireless debugging uses two different ports: one for pairing (shown in the pairing pop-up) and one for connecting (shown on the main Wireless debugging screen). Use the pairing port only with `adb pair 127.0.0.1:PAIR_PORT CODE`, then use the separate connection port from the main Wireless debugging screen with `adb connect 127.0.0.1:PORT`. Wi-Fi must be on (any network, a hotspot is enough).
- **Problem:** Wireless debugging uses two different ports: one for pairing (shown in the pairing pop-up) and one for connecting (shown on the main Wireless debugging screen). Using the pairing port to connect fails.
- **Symptoms:** `failed to connect`, `device offline`, or pairing works once and the connection is refused.
- **Steps:**
  1. `pkg install -y android-tools`.
  2. Developer options > Wireless debugging > "Pair device with pairing code". Keep that pop-up open in split screen with Termux.
  3. `adb pair 127.0.0.1:PAIR_PORT CODE` with the port and code from the pop-up.
  4. `adb connect 127.0.0.1:PORT` with the port from the main Wireless debugging screen.
  5. Wi-Fi must be on (any network, a hotspot is enough).
- **Verify:** `adb devices` lists `127.0.0.1:PORT device`.
- **Why it works:** Pairing proves the key once; the connection port is a separate service and changes each time wireless debugging is switched on.
- **How we know:** Tested: given as forum help and used on a Galaxy S26, Termux, November 2026
- **Open:** The card does not state what to do if the pairing pop-up or main screen cannot be opened, or if the pairing code changes; it only says to keep the pairing pop-up open in split screen with Termux.
- **Tested:** given as forum help and used on a Galaxy S26, Termux, November 2026
- **Sources:** forum answers by termuxSolutions, November 2026; Android developer documentation on wireless debugging
- **Branch:** 5.6 Termux and Android Linux
