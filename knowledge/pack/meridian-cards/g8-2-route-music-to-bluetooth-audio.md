# Route music to Bluetooth audio
- **Question:** How do I make my phone play music through a Bluetooth speaker instead of the phone's earpiece?
- **Also asked as:** Bluetooth speaker not playing audio; route music to Bluetooth; Android audio output Bluetooth
- **Answer:** Open Settings > Sound > Audio output (or Connections > Bluetooth) and select your paired Bluetooth device as the output. Android routes all app audio through the selected Bluetooth A2DP sink, so this changes output for every app including Meridian Chat and Gaming. In Termux, use `pkg install bluez` to get the Bluetooth tools; `hciconfig -a` lists the adapter to confirm it is present, but the actual audio route is still controlled by the system Bluetooth settings, not by Termux commands.
- **Problem:** Music plays through the phone earpiece or wired headset while a Bluetooth speaker is paired. Symptoms: Bluetooth device is connected but no sound, or sound stays on the phone speaker.
- **Symptoms:** Bluetooth is connected but audio stays on the earpiece; or the speaker shows as connected with no sound.
- **Steps:**
  1. Pair the Bluetooth speaker: Settings > Connections > Bluetooth, tap the speaker, confirm pairing.
  2. Open Settings > Sound > Audio output (or Settings > Sound > Bluetooth output) and choose the speaker.
  3. Play music in Chat, Gaming, or another app and confirm sound comes from the speaker.
  4. If the phone ignores the route, toggle Bluetooth off and on, or restart the music app and phone.
  5. For Termux, run `pkg install bluez`, then `hciconfig -a` to confirm the adapter is present; audio routing is still done by the system.
- **Verify:** Play a loud test track and listen; check Settings > Sound > Audio output shows the speaker as selected. In Termux, `hciconfig -a` should list the adapter.
- **Why it works:** Android routes all app audio through the selected Bluetooth A2DP sink, so choosing the device in system settings changes the output for every app including Meridian Chat and Gaming.
- **How we know:** Written by a model from its own knowledge. Not tested, and its sources were not opened.
- **Sources:** Android Settings > Sound > Audio output; Bluetooth pairing documentation
- **Kind:** fix
- **Branch:** 8.2 Music and sound
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
