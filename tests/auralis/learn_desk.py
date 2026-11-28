"""Desk test of learning a word from a recording (as AuralisVoice.learn does on the phone): the candidates from
AuralisG2P (Kotlin, class Ways) are said by Kokoro through sherpa-onnx in Aurora's voice and a man's (each candidate a
made-up word in a word list, as Core does); "your recording" is another voice saying the right way; AuralisMatch (Kotlin,
class Score) must rank that way first. Needs sherpa-onnx (pip), Kokoro int8 multi-lang v1.0 and the compiled tests.
    python3 tests/auralis/learn_desk.py KOKORO_DIR CLASSES_DIR"""
import os, subprocess, sys, tempfile, wave
import numpy as np, sherpa_onnx

K, CP = sys.argv[1], sys.argv[2]
# word, the right way (Kokoro sounds), and the language rule that should find it
CASES = [("Alen", "ˈ a l e n", "hr"), ("Požun", "p ˈ o ʒ u n", "hr"), ("Giuseppe", "ʤ u s ˈ e p e", "it"), ("Jorge", "x ˈ o ɾ x e", "es"),
         ("Schmidt", "ʃ m ˈ i d t", "de"), ("Ljubljana", "ʎ ˈ u b ʎ a n a", "hr"), ("Luigi", "l u ˈ i ʤ i", "it")]
env = dict(os.environ, JAVA_TOOL_OPTIONS=os.environ.get("JAVA_TOOL_OPTIONS", "") + " -Dfile.encoding=UTF-8 -Dsun.stdout.encoding=UTF-8 -Dsun.jnu.encoding=UTF-8", LC_ALL="C.UTF-8")
def kt(*a): return subprocess.run(["kotlin", "-cp", CP] + list(a), capture_output=True, text=True, env=env).stdout
ways = [l.split("\t") for l in kt("Ways", *[c[0] for c in CASES]).splitlines() if l.count("\t") == 2]
d = tempfile.mkdtemp(); lex = os.path.join(d, "lex.txt"); entries = []
for i, (w, how, t) in enumerate(ways): entries.append(("zqc%d" % i, t, w, how))
for i, (w, t, _) in enumerate(CASES): entries.append(("zqtrue%d" % i, t, w, "true"))
open(lex, "w", encoding="utf-8").write("".join("%s %s\n" % (k, t) for k, t, _, _ in entries))
v = np.fromfile(K + "/voices.bin", dtype=np.float32).reshape(-1, 510, 1, 256).copy(); v[53] = 0.6 * v[1] + 0.4 * v[22]
vf = os.path.join(d, "voices.bin"); v.tofile(vf)
tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(
    model=K + "/model.int8.onnx", voices=vf, tokens=K + "/tokens.txt", lexicon=K + "/lexicon-us-en.txt," + lex, lang="en-us"), num_threads=4)))
def save(name, text, sid):
    a = tts.generate(text, sid=sid); x = np.array(a.samples); p = os.path.join(d, name + ".wav")
    with wave.open(p, "wb") as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(a.sample_rate); f.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
    return p
VOICES = [int(x) for x in os.environ.get("VOICES", "53,16,26,21").split(",")]   # Aurora, Michael (US man), George (UK man), Emma (UK woman)
fails = 0; first = 0
for ci, (w, truth, lang) in enumerate(CASES):
    rec = save("rec%d" % ci, "zqtrue%d" % ci, 3)        # "you": af_heart, a voice that is not Aurora's
    cands = [(k, how) for k, t, ww, how in entries if ww == w and how != "true"]
    files = []
    for k, how in cands: files += [save(k + "_%d" % sid, k, sid) for sid in VOICES]
    rank = [l.split("\t")[1].rsplit("_", 1)[0] for l in kt("Score", rec, *files).splitlines()]
    order = list(dict.fromkeys(rank)); hows = [dict(cands)[r] for r in order]
    same = lambda k: [t for kk, t, ww, how in entries if kk == k][0].replace("ˈ ", "").replace(" ", "") == truth.replace("ˈ ", "").replace(" ", "")
    pos = next((i for i, r in enumerate(order) if dict(cands)[r] == lang or same(r)), 99)
    first += pos == 0
    ok = pos < 3          # the Voice studio offers the three closest, chosen by ear
    fails += 0 if ok else 1
    print(("ok   " if ok else "FAIL ") + "%s: the right way is number %d of %d (%s); order: %s" % (w, pos + 1, len(order), lang, " ".join(hows)))
print("first choice right: %d of %d" % (first, len(CASES)))
print("all passed" if not fails else "%d failed" % fails)
sys.exit(1 if fails else 0)
