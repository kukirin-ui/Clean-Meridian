"""The recordings tests/auralis/AuralisLogicTest.kt runs on: speech made with Kokoro (Aurora's engine, tools/voice), plus
tones and noise. 16 kHz mono WAV. Nothing is downloaded: Kokoro must be set up (sh tools/voice/setup.sh, or the files in
~/.meridian/voice).
    python3 tests/auralis/make_audio.py /tmp/aurtest
adam0..3: a male voice, six turns each with a pause inside (a comma), 1.2 s of quiet between turns, at four paces.
bella:    another (female) voice, the same way. clipped: adam0 eight times too loud. noise: 5 s of steady noise.
sine90/120/220: 2 s tones at those pitches."""
import os
import sys
import wave

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "tools", "voice"))
import meridian_voiced as mv  # noqa: E402

RATE = 16000
LINES = [
    ["Good morning Aurora,", "what is on the list today?"],
    ["Open the gaming app,", "and start the last level."],
    ["Read me the news,", "but only the short version."],
    ["How warm is it outside,", "and will it rain later?"],
    ["Remind me at six,", "to call my brother back."],
    ["Turn the music down,", "it is far too loud now."],
]


def out(path, x):
    x = np.clip(x, -1, 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes((x * 32767).astype("<i2").tobytes())


def room(n, rng):
    return rng.normal(0, 10 ** (-58 / 20), n).astype(np.float32)   # a quiet room, about -58 dB


def speech(v, voice, speed, rng):
    parts = []
    for a, b in LINES:
        t = []
        for half in (a, b):
            y = v.speak(half, speed=speed, voice={voice: 1.0})
            y = mv.resample(np.asarray(y, dtype=np.float32), 24000, RATE)
            t.append(mv.trim(y, RATE))   # Kokoro's own trailing quiet would make the inner pause too long
        parts += [t[0], np.zeros(int(RATE * 0.35), np.float32), t[1], np.zeros(int(RATE * 1.2), np.float32)]
    x = np.concatenate([np.zeros(int(RATE * 0.8), np.float32)] + parts)
    return x + room(len(x), rng)


def main():
    d = sys.argv[1] if len(sys.argv) > 1 else "/tmp/aurtest"
    os.makedirs(d, exist_ok=True)
    rng = np.random.default_rng(7)
    t = np.arange(RATE * 2) / RATE
    for f in (90, 120, 220):
        out(os.path.join(d, "sine%d.wav" % f), 0.3 * np.sin(2 * np.pi * f * t))
    out(os.path.join(d, "noise.wav"), rng.normal(0, 0.05, RATE * 5))
    v = mv.Voice()
    for i, sp in enumerate((1.0, 0.95, 1.05, 0.9)):
        x = speech(v, "am_adam", sp, rng)
        out(os.path.join(d, "adam%d.wav" % i), x)
        if i == 0:
            out(os.path.join(d, "clipped.wav"), x * 8)
    out(os.path.join(d, "bella.wav"), speech(v, "af_bella", 1.0, rng))
    print("made in", d)


if __name__ == "__main__":
    main()
