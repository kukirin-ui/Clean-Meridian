#!/usr/bin/env python3
"""Meridian's voice, resident in Termux (3.0.00).

One process holds Kokoro (82M, int8, ONNX) and speaks for all five apps: each app asks Core, Core runs `meridian-voice say`
in Termux, and that writes one line to this process's FIFO. Nothing leaves the phone; no port is used (8083 stays free).

  text -> sentences -> phonemes (espeak-ng, the way Kokoro was trained: IPA with stress, punctuation kept)
       -> tokens -> Kokoro (the Meridian voice) -> 24 kHz wav -> play-audio
The next sentence is made while the one before it plays, so the first words come quickly. `stop` ends speech at once.
The Meridian voice is a blend of two of Kokoro's female voices (MERIDIAN_VOICE below), so it is nobody else's.
After IDLE seconds with nothing to say the process ends and frees its memory; the next `say` starts it again.

Lines on the FIFO (JSON): {"op":"say","text":"...","speed":1.0} | {"op":"stop"} | {"op":"quit"}
"""
import json, os, queue, re, signal, subprocess, sys, threading, time, wave

HOME = os.path.expanduser("~/.meridian/voice")
FIFO = os.path.join(HOME, "in")
PID = os.path.join(HOME, "voiced.pid")
LOG = os.path.join(HOME, "voiced.log")
MODEL = os.path.join(HOME, "kokoro-v1.0.int8.onnx")
VOICES = os.path.join(HOME, "voices-v1.0.bin")
VOCAB = os.path.join(HOME, "kokoro-vocab.json")
LEXICON = os.path.join(HOME, "lexicon.json")   # your corrections: {"Word": "/IPA/" or "how to say it"}; read again when it changes
# words espeak says wrong, in IPA. Alen is Croatian: A-len, the stress on the first syllable (espeak says "Allen")
BUILTIN_LEXICON = {"Alen": "/ˈɑːlɛn/", "Aurora": "/ɔːɹˈɔːɹə/", "Termux": "/tˈɜːmʌks/", "NullCloud": "/nˈʌlklaʊd/", "llama.cpp": "/lˈɑːmə sˌiːpˌiːpˈiː/"}
MERIDIAN_VOICE = {"af_heart": 0.6, "bf_emma": 0.4}   # warm American, clear British: one voice of our own
SPEED = 1.0
IDLE = 20 * 60
RATE = 24000
MAX_PHONEMES = 510
PUNCT = re.compile(r'([.,!?;:…—]+)(?=\s|$)')


def log(*a):
    try:
        with open(LOG, "a") as f:
            f.write(time.strftime("%H:%M:%S ") + " ".join(str(x) for x in a) + "\n")
    except OSError:
        pass


class Voice:
    def __init__(self):
        import numpy as np
        import onnxruntime as ort
        self.np = np
        o = ort.SessionOptions()
        o.intra_op_num_threads = max(2, min(6, (os.cpu_count() or 4) - 2))   # leave cores for whatever else runs
        o.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
        self.sess = ort.InferenceSession(MODEL, o, providers=["CPUExecutionProvider"])
        v = np.load(VOICES)
        self.style = sum(v[k].astype(np.float32) * w for k, w in MERIDIAN_VOICE.items())   # (510, 1, 256)
        with open(VOCAB, encoding="utf-8") as f:
            self.vocab = json.load(f)
        self.lex, self.lexAt = dict(BUILTIN_LEXICON), 0
        self.espeak = "espeak-ng" if subprocess.run(["sh", "-c", "command -v espeak-ng"], capture_output=True).returncode == 0 else "espeak"

    def lexicon(self):
        """the built-in words plus yours (lexicon.json), read again whenever the file changes"""
        try:
            t = os.path.getmtime(LEXICON)
            if t != self.lexAt:
                with open(LEXICON, encoding="utf-8") as f:
                    mine = json.load(f)
                self.lex, self.lexAt = dict(BUILTIN_LEXICON, **{k: str(v) for k, v in mine.items()}), t
        except (OSError, ValueError):
            pass
        return self.lex

    def say_word(self, seg):
        """one piece of text between punctuation: words from the lexicon as given, the rest through espeak"""
        lex = self.lexicon()
        if not lex:
            return self.ipa(seg)
        keys = sorted(lex, key=len, reverse=True)
        pat = re.compile(r"(?<![\w.])(" + "|".join(re.escape(k) for k in keys) + r")((?:['’]s)?)(?![\w])", re.I)
        out, last = [], 0
        for m in pat.finditer(seg):
            if m.start() > last:
                out.append(self.ipa(seg[last:m.start()]))
            v = lex.get(m.group(1)) or next((lex[k] for k in lex if k.lower() == m.group(1).lower()), "")
            out.append((v.strip("/") if v.startswith("/") else self.ipa(v)) + ("z" if m.group(2) else ""))   # IPA as is; a spelling ("Ah-len") through espeak; Alen's
            last = m.end()
        if last < len(seg):
            out.append(self.ipa(seg[last:]))
        return " ".join(x for x in out if x)

    def ipa(self, seg):
        seg = seg.strip()
        if not seg:
            return ""
        r = subprocess.run([self.espeak, "-q", "--ipa", "-v", "en-us", seg], capture_output=True, text=True, timeout=20)
        return " ".join(r.stdout.split())

    def phonemes(self, text):
        """espeak-ng's IPA with stress, one piece of text between punctuation at a time, the punctuation put back: what
        Kokoro was trained on (the phonemizer library does the same; the espeak program alone drops the punctuation)."""
        out, parts = [], PUNCT.split(text)
        for i in range(0, len(parts), 2):
            seg = parts[i].strip()
            if seg:
                out.append(self.say_word(seg))
            if i + 1 < len(parts):
                if out:
                    out[-1] = out[-1] + parts[i + 1]
                else:
                    out.append(parts[i + 1])
        ph = " ".join(out)
        return "".join(c for c in ph if c in self.vocab).strip()

    def speak(self, text, speed):
        np = self.np
        ph = self.phonemes(text)
        tok = [self.vocab[c] for c in ph][:MAX_PHONEMES]
        if not tok:
            return None
        style = self.style[len(tok) - 1]
        audio = self.sess.run(None, {"tokens": np.array([[0, *tok, 0]], dtype=np.int64),
                                     "style": style.astype(np.float32), "speed": np.array([speed], dtype=np.float32)})[0]
        return np.clip(audio, -1, 1)


def sentences(text):
    """Speakable pieces: sentences, long ones cut at commas, none above Kokoro's phoneme limit"""
    text = re.sub(r"\s+", " ", str(text)).strip()
    out = []
    for s in re.split(r"(?<=[.!?…])\s+", text):
        while len(s) > 300:
            cut = s.rfind(", ", 0, 300)
            cut = cut + 1 if cut > 60 else 300
            out.append(s[:cut].strip()); s = s[cut:].strip()
        if s:
            out.append(s)
    return out


def write_wav(path, audio):
    import numpy as np
    pcm = (audio * 32767).astype(np.int16).tobytes()
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE); w.writeframes(pcm)


def main():
    os.makedirs(HOME, exist_ok=True)
    if not os.path.exists(FIFO):
        os.mkfifo(FIFO)
    with open(PID, "w") as f:
        f.write(str(os.getpid()))
    t0 = time.time()
    voice = Voice()
    log("ready in %.1fs" % (time.time() - t0))

    say_q, play_q = queue.Queue(), queue.Queue()
    state = {"gen": 0, "player": None, "last": time.time()}

    def maker():
        n = 0
        while True:
            gen, text, speed = say_q.get()
            for s in sentences(text):
                if gen != state["gen"]:
                    break
                t = time.time()
                try:
                    a = voice.speak(s, speed)
                except Exception as e:   # one bad sentence does not stop the voice
                    log("speak failed:", e); continue
                if a is None or gen != state["gen"]:
                    continue
                n += 1
                path = os.path.join(HOME, "say-%d.wav" % (n % 4))
                write_wav(path, a)
                log("made %.1fs of speech in %.2fs" % (len(a) / RATE, time.time() - t))
                play_q.put((gen, path))

    def player():
        while True:
            gen, path = play_q.get()
            if gen != state["gen"]:
                continue
            try:
                p = subprocess.Popen(["play-audio", path], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                state["player"] = p
                p.wait()
            except Exception as e:
                log("play failed:", e)
            state["player"] = None
            state["last"] = time.time()

    threading.Thread(target=maker, daemon=True).start()
    threading.Thread(target=player, daemon=True).start()

    def stop():
        state["gen"] += 1
        p = state["player"]
        if p:
            try: p.terminate()
            except Exception: pass

    def idle_watch():
        while True:
            time.sleep(30)
            if time.time() - state["last"] > IDLE and say_q.empty() and play_q.empty() and not state["player"]:
                log("idle: ending to free memory")
                os._exit(0)
    threading.Thread(target=idle_watch, daemon=True).start()

    while True:
        with open(FIFO, encoding="utf-8") as f:   # blocks until a writer opens it; one or more lines per writer
            for line in f:
                try:
                    m = json.loads(line)
                except ValueError:
                    continue
                state["last"] = time.time()
                op = m.get("op")
                if op == "say" and m.get("text"):
                    if m.get("interrupt", True):
                        stop()
                    say_q.put((state["gen"], m["text"], float(m.get("speed") or SPEED)))
                elif op == "stop":
                    stop()
                elif op == "quit":
                    stop(); log("quit"); os._exit(0)


if __name__ == "__main__":
    signal.signal(signal.SIGTERM, lambda *a: os._exit(0))
    try:
        main()
    except Exception as e:
        log("voiced ended:", repr(e))
        raise
