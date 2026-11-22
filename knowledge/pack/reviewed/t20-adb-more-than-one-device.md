# T20. adb: more than one device/emulator
- **Question:** How do I fix `adb: more than one device/emulator` when multiple devices are connected?
- **Also asked as:** adb error: more than one device and emulator; adb: more than one device/emulator; how to run adb command on a specific device
- **Answer:** An adb command fails when several devices or emulators are connected because adb needs exactly one target. List the devices with `adb devices -l`, then point the command at one with `adb -s SERIAL shell …` (the serial of a wireless device is `IP:PORT`), or set `export ANDROID_SERIAL=SERIAL` for the whole session. Drop stale wireless entries with `adb disconnect IP:PORT`.
- **Problem:** An adb command stops because several devices are connected.
- **Symptoms:** `adb: more than one device/emulator`; `error: more than one device and emulator`.
- **Steps:**
  1. List them with serials: `adb devices -l`.
  2. Point the command at one: `adb -s SERIAL shell …` (the serial of a wireless device is `IP:PORT`).
  3. For a whole session: `export ANDROID_SERIAL=SERIAL`.
  4. Drop stale wireless entries: `adb disconnect IP:PORT`.
- **Verify:** `adb -s SERIAL get-state` prints `device`.
- **Why it works:** adb needs exactly one target; `-s` or `ANDROID_SERIAL` names it.
- **How we know:** Not recorded in the card.
- **Sources:** Android developers, "Android Debug Bridge (adb)": send commands to a specific device.
- **Fixed by:** Meridian Family knowledge pack (draft)
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
