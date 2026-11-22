# T20. adb: more than one device/emulator
- **Problem:** An adb command stops because several devices are connected.
- **Symptoms:** `adb: more than one device/emulator`; `error: more than one device and emulator`.
- **Steps:**
  1. List them with serials: `adb devices -l`.
  2. Point the command at one: `adb -s SERIAL shell …` (the serial of a wireless device is `IP:PORT`).
  3. For a whole session: `export ANDROID_SERIAL=SERIAL`.
  4. Drop stale wireless entries: `adb disconnect IP:PORT`.
- **Why it works:** adb needs exactly one target; `-s` or `ANDROID_SERIAL` names it.
- **Verify:** `adb -s SERIAL get-state` prints `device`.
- **Sources:** Android developers, "Android Debug Bridge (adb)": send commands to a specific device.
- **Fixed by:** Meridian Family knowledge pack (draft)
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
