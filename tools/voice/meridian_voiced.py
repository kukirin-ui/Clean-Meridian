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
VOICECONF = os.path.join(HOME, "voice.json")   # Aurora's voice as the Voice studio sets it; read again when it changes
# Aurora's default: Aoede (warm American) 60 % with Isabella (clear British) 40 % ("voice eleven" in the audition)
DEFAULT_VOICE = {"blend": {"af_aoede": 0.6, "bf_isabella": 0.4}, "speed": 1.0, "pitch": 0, "pause": 180}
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
        self.voices = np.load(VOICES)
        self.conf, self.confAt = dict(DEFAULT_VOICE), -1
        self.style = self.blend(DEFAULT_VOICE["blend"])   # (510, 1, 256)
        with open(VOCAB, encoding="utf-8") as f:
            self.vocab = json.load(f)
        self.lex, self.lexAt = dict(BUILTIN_LEXICON), 0
        self.espeak = "espeak-ng" if subprocess.run(["sh", "-c", "command -v espeak-ng"], capture_output=True).returncode == 0 else "espeak"

    def blend(self, mix):
        """a voice from shares of Kokoro's voices (they need not add up to 1: they are scaled)"""
        np = self.np
        mix = {k: float(w) for k, w in (mix or {}).items() if k in self.voices.files and float(w) > 0} or DEFAULT_VOICE["blend"]
        t = sum(mix.values())
        return sum(self.voices[k].astype(np.float32) * (w / t) for k, w in mix.items())

    def config(self):
        """the Voice studio's settings (voice.json), the default when there are none"""
        try:
            t = os.path.getmtime(VOICECONF)
            if t != self.confAt:
                with open(VOICECONF, encoding="utf-8") as f:
                    c = dict(DEFAULT_VOICE, **json.load(f))
                self.conf, self.confAt, self.style = c, t, self.blend(c.get("blend"))
        except (OSError, ValueError):
            if self.confAt != 0:
                self.conf, self.confAt, self.style = dict(DEFAULT_VOICE), 0, self.blend(DEFAULT_VOICE["blend"])
        return self.conf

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

    def speak(self, text, speed=None, voice=None, ph=None):
        """text (or ready phonemes) in Aurora's voice; voice: a one-off blend for the Voice studio's previews"""
        np = self.np
        conf = self.config()
        if speed is None:
            speed = float(conf.get("speed") or 1.0)
        ph = ph if ph is not None else self.phonemes(text)
        tok = [self.vocab[c] for c in ph if c in self.vocab][:MAX_PHONEMES]
        if not tok:
            return None
        style = (self.blend(voice) if voice else self.style)[len(tok) - 1]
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
        import numpy as np
        while True:
            gen, text, speed, look = say_q.get()
            conf = voice.config()
            look = look or {}
            pitch = int(look.get("pitch", conf.get("pitch", 0)) or 0)
            pause = max(0, min(1500, int(look.get("pause", conf.get("pause", 180)) or 0)))
            for s in ([look["ph"]] if look.get("ph") else sentences(text)):   # the Voice studio plays ready phonemes as they are
                if gen != state["gen"]:
                    break
                t = time.time()
                try:
                    a = voice.speak(s, speed if speed else look.get("speed"), look.get("blend"), ph=look.get("ph"))
                except Exception as e:   # one bad sentence does not stop the voice
                    log("speak failed:", e); continue
                if a is None or gen != state["gen"]:
                    continue
                a = np.concatenate([a, np.zeros(int(RATE * pause / 1000), dtype=np.float32)])
                n += 1
                path = os.path.join(HOME, "say-%d.wav" % (n % 4))
                write_wav(path, a)
                if pitch:   # higher or lower without changing the speed (sox), in cents
                    try:
                        subprocess.run(["sox", path, path + ".p.wav", "pitch", str(max(-600, min(600, pitch)))], check=True, capture_output=True, timeout=30)
                        os.replace(path + ".p.wav", path)
                    except Exception as e:
                        log("pitch failed:", e)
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
                    look = dict(m.get("voice") or {})
                    if m.get("ph"):
                        look["ph"] = "".join(c for c in str(m["ph"]) if c in voice.vocab)
                    say_q.put((state["gen"], m["text"], float(m["speed"]) if m.get("speed") else None, look))
                elif op == "stop":
                    stop()
                elif op == "quit":
                    stop(); log("quit"); os._exit(0)


# ---------------------------------------------------------------- learning a word from your voice
# You say the word; she builds the ways it could be said (espeak reading it as English, British, Croatian, German,
# Italian, Spanish, French, Dutch; each with the stress on each syllable), says each one herself and in a man's voice too
# (so a man saying it matches as well as a woman), and keeps the one whose sound is closest to yours: log-mel frames with
# each recording's own mean and spread removed (so your voice and hers compare by what is said, not by who says it), and
# dynamic time warping (so a faster or slower word still lines up). The closest goes into the lexicon; the next ones are
# printed so the Voice studio can offer them.
LANGS = ["en-us", "en-gb", "hr", "de", "it", "es", "fr", "nl"]
VOWELS = "ɑæaʌɛeəɪiɔoʊuɜɚᵻɐ"


def read_wav(path):
    import numpy as np
    with wave.open(path, "rb") as w:
        sr, n, ch, sw = w.getframerate(), w.getnframes(), w.getnchannels(), w.getsampwidth()
        x = np.frombuffer(w.readframes(n), dtype=np.int16 if sw == 2 else np.uint8).astype(np.float32)
    if sw != 2:
        x = x - 128
    x = x.reshape(-1, ch).mean(1) / 32768.0
    return x, sr


def resample(x, sr, to):
    import numpy as np
    if sr == to:
        return x
    n = int(len(x) * to / sr)
    return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x).astype(np.float32)


def trim(x, sr):
    """the word alone: the frames above a fifth of the loudest, with a little air around them"""
    import numpy as np
    f = int(sr * 0.02)
    if len(x) < f * 3:
        return x
    e = np.array([np.sqrt(np.mean(x[i:i + f] ** 2)) for i in range(0, len(x) - f, f)])
    on = np.where(e > max(e.max() * 0.2, 1e-4))[0]
    if not len(on):
        return x
    a, b = max(0, on[0] - 2) * f, min(len(x), (on[-1] + 3) * f)
    return x[a:b]


def quality(x, sr=16000):
    """Is the recording of a word good enough to learn from? None when it is, else why not, in plain words (Auralis's
    quality gate, the same thresholds: distorted, too quiet against the room, too short, too long). Nothing is kept
    from a recording that fails."""
    import numpy as np
    f = int(sr * 0.02)
    if len(x) < f * 5:
        return "nothing was recorded: hold the button and say the word"
    if np.mean(np.abs(x) > 0.985) > 0.005:
        return "too loud, it distorted: hold the phone a little further away and say it again"
    e = np.array([np.sqrt(np.mean(x[i:i + f] ** 2)) for i in range(0, len(x) - f, f)])
    floor = max(np.percentile(e, 10), 1e-5)
    if e.max() < floor * 4:
        return "too quiet against the room: say it closer to the phone, or a little louder"
    speech = np.sum(e > max(floor * 4, e.max() * 0.2)) * 0.02
    if speech < 0.2:
        return "too short: say the word once, clearly"
    if speech > 3.0:
        return "too long: say only the word"
    return None


def logmel(x, sr=16000, n=40):
    import numpy as np
    win, hop, nfft = int(sr * 0.025), int(sr * 0.010), 512
    if len(x) < win:
        x = np.pad(x, (0, win - len(x)))
    x = np.append(x[0], x[1:] - 0.97 * x[:-1])
    frames = np.stack([x[i:i + win] * np.hamming(win) for i in range(0, len(x) - win + 1, hop)])
    pw = np.abs(np.fft.rfft(frames, nfft)) ** 2
    mel = lambda f: 2595 * np.log10(1 + f / 700)
    imel = lambda m: 700 * (10 ** (m / 2595) - 1)
    pts = imel(np.linspace(mel(60), mel(sr / 2 - 200), n + 2))
    bins = np.floor((nfft + 1) * pts / sr).astype(int)
    fb = np.zeros((n, nfft // 2 + 1))
    for j in range(1, n + 1):
        l, c, r = bins[j - 1], bins[j], bins[j + 1]
        fb[j - 1, l:c] = (np.arange(l, c) - l) / max(1, c - l)
        fb[j - 1, c:r] = (r - np.arange(c, r)) / max(1, r - c)
    m = np.log(pw @ fb.T + 1e-8)
    return (m - m.mean(0)) / (m.std(0) + 1e-6)


def dtw(a, b):
    import numpy as np
    n, m = len(a), len(b)
    d = np.sqrt(((a[:, None, :] - b[None, :, :]) ** 2).sum(-1))
    c = np.full((n + 1, m + 1), np.inf); c[0, 0] = 0
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            c[i, j] = d[i - 1, j - 1] + min(c[i - 1, j], c[i, j - 1], c[i - 1, j - 1])
    return c[n, m] / (n + m)


def candidates(v, word):
    """the ways the word could be said: espeak in each language, then the stress moved to each syllable"""
    seen, out = set(), []
    def add(ph, how):
        ph = "".join(c for c in ph if c in v.vocab).strip()
        if ph and ph not in seen:
            seen.add(ph); out.append((ph, how))
    for lang in LANGS:
        try:
            r = subprocess.run([v.espeak, "-q", "--ipa", "-v", lang, word], capture_output=True, text=True, timeout=20)
            add(" ".join(r.stdout.split()), lang)
        except Exception:
            pass
    for ph, how in list(out):
        bare = ph.replace("ˈ", "").replace("ˌ", "")
        starts = [i for i, ch in enumerate(bare) if ch in VOWELS and (i == 0 or bare[i - 1] not in VOWELS + "ː")]
        for k in starts[:4]:
            onset = k
            while onset > 0 and bare[onset - 1] not in VOWELS + "ː " and k - onset < 1:
                onset -= 1
            add(bare[:onset] + "ˈ" + bare[onset:], how + ", stress " + str(starts.index(k) + 1))
    return out[:30]


def learn(word, wav):
    """the sounds: all the ways it could be said, in her voice; the closest eight again in a man's voice too. The closest
    is kept at once; the next ones are offered (the Voice studio plays them, and moves the stress by ear)"""
    import numpy as np
    v = Voice()
    you, sr = read_wav(wav)
    you = resample(you, sr, 16000)
    why = quality(you)
    if why:
        return {"word": word, "error": why}
    you = trim(you, 16000)
    fy = logmel(you)
    male = v.blend({"am_michael": 1.0})
    def render(ph, st):
        tok = [v.vocab[c] for c in ph][:MAX_PHONEMES]
        a = v.sess.run(None, {"tokens": np.array([[0, *tok, 0]], dtype=np.int64), "style": st[len(tok) - 1].astype(np.float32),
                              "speed": np.array([1.0], dtype=np.float32)})[0]
        return trim(resample(a, RATE, 16000), 16000)
    cands = candidates(v, word)
    first = []
    for ph, how in cands:
        a = render(ph, v.style)
        first.append([dtw(fy, logmel(a)), ph, how, a])
    first.sort(key=lambda x: x[0])
    top = first[:8]
    for t in top:
        t[0] = min(t[0], dtw(fy, logmel(render(t[1], male))))
    top.sort(key=lambda x: x[0])
    if not top:
        return {"word": word, "error": "no way to say it was found"}
    # the sounds: the closest ways, one per set of sounds (where the stress falls, you choose by ear in the Voice studio:
    # the recording finds the sounds well, the stress not reliably)
    bare = lambda p: p.replace("ˈ", "").replace("ˌ", "")
    order, seen = [], set()
    for t in top + first:
        if bare(t[1]) not in seen:
            seen.add(bare(t[1])); order.append(t)
    kept = order[0]
    lex = {}
    try:
        with open(LEXICON, encoding="utf-8") as f:
            lex = json.load(f)
    except (OSError, ValueError):
        pass
    lex[word] = "/" + kept[1] + "/"
    with open(LEXICON + ".part", "w", encoding="utf-8") as f:
        json.dump(lex, f, ensure_ascii=False, indent=1)
    os.replace(LEXICON + ".part", LEXICON)
    return {"word": word, "kept": kept[1], "options": [{"ipa": t[1], "how": t[2], "distance": round(float(t[0]), 3)} for t in order[:5]]}


if __name__ == "__main__" and len(sys.argv) > 1 and sys.argv[1] == "learn":
    print(json.dumps(learn(sys.argv[2], sys.argv[3]), ensure_ascii=False))
    sys.exit(0)

if __name__ == "__main__":
    signal.signal(signal.SIGTERM, lambda *a: os._exit(0))
    try:
        main()
    except Exception as e:
        log("voiced ended:", repr(e))
        raise
