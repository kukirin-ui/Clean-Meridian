"""Aurora's word learning refuses a recording it cannot learn from, and says why (tools/voice/meridian_voiced.py quality):
distorted, too quiet against the room, too short, too long, nothing. A good one passes; nothing is kept from a bad one.
    python3 tests/voicequality.py"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools", "voice"))
import meridian_voiced as mv  # noqa: E402

r = np.random.default_rng(0)
SR = 16000
fails = 0


def room(n):
    return r.normal(0, 0.002, n)


def word(sec, amp=0.3):
    t = np.arange(int(SR * sec)) / SR
    return amp * np.sin(2 * np.pi * 180 * t) * np.hanning(len(t))


def ok(c, name, x=None):
    global fails
    print(("ok   " if c else "FAIL ") + name + ("" if c or x is None else "  | %s" % x))
    fails += 0 if c else 1


q = lambda x: mv.quality(np.asarray(x, dtype=np.float32))
ok(q(np.concatenate([room(8000), word(0.6) + room(int(SR * .6)), room(8000)])) is None, "a clear word passes")
ok("distorted" in (q(np.clip(np.concatenate([room(8000), word(0.6, 3.0), room(8000)]), -1, 1)) or ""), "distorted: refused")
ok("too quiet" in (q(np.concatenate([room(8000), word(0.6, 0.004) + room(int(SR * .6)), room(8000)])) or ""), "too quiet against the room: refused")
ok("too short" in (q(np.concatenate([room(8000), word(0.12), room(8000)])) or ""), "too short: refused")
ok("too long" in (q(np.concatenate([room(4000), np.tile(word(0.5), 9), room(4000)])) or ""), "too long (a sentence, not a word): refused")
ok("nothing" in (q(np.zeros(100)) or ""), "nothing recorded: said so")
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools", "voice", "meridian-voice"), encoding="utf-8").read()
ok(src.count("trap 'rm -f \"$H/rec.m4a\" \"$H/rec.wav\"' EXIT") == 2, "both uses of the microphone delete the recording when done")
print("all passed" if not fails else "%d failed" % fails)
sys.exit(1 if fails else 0)
