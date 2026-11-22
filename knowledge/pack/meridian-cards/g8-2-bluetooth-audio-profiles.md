# Bluetooth audio profiles
- **Question:** What is the difference between A2DP, HFP and HSP Bluetooth profiles, and which one plays music?
- **Also asked as:** A2DP vs HFP vs HSP difference; which Bluetooth profile plays audio; Bluetooth audio profiles explained
- **Answer:** A2DP (Advanced Audio Distribution Profile) is the profile that plays music and high-quality audio from your phone to a speaker or headphones. HFP (Hands-Free Profile) and HSP (Headset Profile) are voice-oriented profiles for calls, using low-quality codecs and a microphone. Use A2DP for music; use HFP/HSP only for phone calls.
- **Problem:** A user connects a Bluetooth speaker or headphones and audio does not play, or only call audio works, or they cannot tell which profile is active. Symptoms: no sound from music apps, sound only during calls, or audio dropping/low quality.
- **Symptoms:** No music sound, only call audio, low-quality or distorted music, or profile mismatch after reconnecting.
- **Steps:**
  1. Identify the profile in use: A2DP for media/music, HFP/HSP for voice/calls.
  2. Check the device's Bluetooth settings for the active audio profile; most Android phones show A2DP under 'Media' or 'Audio'.
  3. If music does not play, ensure A2DP is selected and the device is paired as an A2DP sink/source.
  4. For calls only, HFP/HSP is expected and provides microphone audio, not music.
  5. On Android, open the paired device's settings (the gear next to it) and check that Media audio is on; Termux cannot reach the phone's Bluetooth stack, so there is no shell command for this.
- **Verify:** Play a music file and confirm sound from the speaker/headphones; check the Bluetooth dialog shows 'A2DP' active. For calls, confirm HFP/HSP is active during a call.
- **Why it works:** A2DP is designed for high-quality media streaming, while HFP/HSP are legacy voice profiles with narrowband codecs, so only A2DP reliably plays music.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Bluetooth SIG profile specifications: A2DP, HFP and HSP
- **Kind:** reference
- **Branch:** 8.2 Music and sound
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
