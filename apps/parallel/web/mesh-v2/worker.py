#!/usr/bin/env python3
"""Mesh v2 worker, no fixed roles. mesh.json lists the models you ticked in Parallel, each with a level 1-4
(from its size and quantisation, Chat's rule). Every job asks for a level: extract 1, recipe 2, check 3, plan 4.
The lightest model at or above that level answers; a weak answer moves up a level. One model alone does every job.
llama-server runs in Termux and is started per model when a job needs it; at most keep_loaded stay up.
Every prompt starts with RULES.md and the matching notes from my-knowledge/. The heat pause is off unless pause_c is set."""
import collections, glob, html, json, os, re, subprocess, sys, time, urllib.request
D = os.path.dirname(os.path.abspath(__file__)); os.chdir(D)
sys.path.insert(0, D); import task as T
CFG = json.load(open("mesh.json"))
MODELS = sorted([m for m in CFG.get("models", []) if m.get("file")], key=lambda m: int(m.get("level", 1)))
JOBS = CFG.get("jobs", {"extract": 1, "recipe": 2, "check": 3, "plan": 4})
KEEP = max(1, int(CFG.get("keep_loaded", 1))); PORT0 = int(CFG.get("port", 8090))
TH = CFG.get("thermal", {}) or {}
PAUSE, RESUME, POLL = int(TH.get("pause_c") or 0), int(TH.get("resume_c") or 0), int(TH.get("poll_s") or 10)
MIN = CFG.get("eeat", {}).get("min_score", 7); RETRIES = 2
HOST = os.environ.get("MESH_HOST", "127.0.0.1"); LLAMA = os.environ.get("LLAMA", "llama-server")
for d in ("references", "output", "my-knowledge", "logs"): os.makedirs(d, exist_ok=True)

def log(*a): print(time.strftime("%H:%M:%S"), *a, flush=True)
def temp():
    m = 0
    for z in glob.glob("/sys/class/thermal/thermal_zone*/temp"):
        try: v = int(open(z).read().strip()); m = max(m, v // 1000 if v > 1000 else v)
        except Exception: pass
    return m
def thermal():
    if not PAUSE: return
    t = temp()
    if t >= PAUSE:
        log(f"hot {t}C: pause")
        while temp() > RESUME: time.sleep(POLL)
        log(f"cool {temp()}C: resume")
def words(s): return set(w for w in re.findall(r"[a-z0-9]{4,}", s.lower()))
def knowledge(text, limit):
    try: rules = open("RULES.md").read()
    except Exception: rules = ""
    want = words(text); notes = []
    for f in sorted(glob.glob("my-knowledge/*.md") + glob.glob("my-knowledge/*.txt")):
        if os.path.basename(f) == "README.md": continue
        try: body = open(f, errors="ignore").read()
        except Exception: continue
        score = len(want & words(body + " " + os.path.basename(f)))
        if score: notes.append((score, f, body))
    notes.sort(key=lambda n: -n[0]); out = "## RULES.md\n" + rules + "\n"
    for _, f, body in notes:
        chunk = f"## {f}\n{body}\n"
        if len(out) + len(chunk) > limit: chunk = chunk[: max(0, limit - len(out))]
        if not chunk: break
        out += chunk
    return out
LOADED = collections.OrderedDict()   # model file -> (port, process), least recently used first
def pick(job, above=0):
    """the lightest model at or above the job's level (and above `above`), else the strongest there is"""
    need = max(int(JOBS.get(job, 1)), above + 1)
    for m in MODELS:
        if int(m.get("level", 1)) >= need: return m
    return MODELS[-1] if MODELS and int(MODELS[-1].get("level", 1)) > above else None
def up(port):
    try: return urllib.request.urlopen(f"http://{HOST}:{port}/health", timeout=3).status == 200
    except Exception: return False
def serve(m):
    f = m["file"]
    if f in LOADED:
        LOADED.move_to_end(f); return LOADED[f][0]
    while len(LOADED) >= KEEP:
        old, (p, proc) = LOADED.popitem(last=False)
        log("unload", os.path.basename(old))
        try: proc.terminate(); proc.wait(timeout=20)
        except Exception: pass
    used = {p for p, _ in LOADED.values()}
    port = next(p for p in range(PORT0, PORT0 + 32) if p not in used)
    cmd = [LLAMA, "-m", f, "--port", str(port), "-c", str(m.get("ctx", 2048)), "-t", str(m.get("threads", 4)), "--host", HOST]
    if m.get("ngl") not in (None, ""): cmd += ["-ngl", str(m["ngl"])]
    log("load", os.path.basename(f), "level", m.get("level"), "port", port)
    proc = subprocess.Popen(cmd, stdout=open(f"logs/{os.path.basename(f)}.log", "a"), stderr=subprocess.STDOUT)
    LOADED[f] = (port, proc)
    for _ in range(240):
        if up(port): return port
        if proc.poll() is not None: break
        time.sleep(1)
    LOADED.pop(f, None)
    raise RuntimeError(f"llama-server did not start for {f}; see logs/{os.path.basename(f)}.log")
def weak(txt): return len(txt.strip()) < 20
def ask(job, prompt):
    above = 0
    while True:
        m = pick(job, above)
        if not m: raise RuntimeError("no model in mesh.json: tick a model in Parallel")
        budget = int(int(m.get("ctx", 2048)) * 3 * 0.8)  # rough chars
        pre = knowledge(prompt, budget // 3)
        full = (pre + "\n## TASK\n" + prompt)[:budget]
        body = json.dumps({"messages": [{"role": "user", "content": full}], "temperature": 0.2, "max_tokens": 600}).encode()
        txt = ""
        for i in range(3):
            thermal()
            try:
                port = serve(m)
                q = urllib.request.Request(f"http://{HOST}:{port}/v1/chat/completions", body, {"Content-Type": "application/json"})
                j = json.load(urllib.request.urlopen(q, timeout=600))
                txt = re.sub(r"<think>.*?</think>", "", j["choices"][0]["message"]["content"], flags=re.S).strip()
                break
            except Exception as e:
                log(f"{job}: {os.path.basename(m['file'])} not ready ({e}); retry"); time.sleep(5)
        lvl = int(m.get("level", 1))
        if not weak(txt) or not any(int(x.get("level", 1)) > lvl for x in MODELS): return txt
        log(f"{job}: weak answer at level {lvl}, moving up"); above = lvl
def fetch(url):
    try:
        import requests
        t = requests.get(url, timeout=30, headers={"User-Agent": "Mozilla/5.0 meridian-mesh"}).text
    except ImportError:
        t = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 meridian-mesh"}), timeout=30).read().decode("utf-8", "ignore")
    t = re.sub(r"(?is)<(script|style|noscript|svg).*?</\1>", " ", t)
    t = html.unescape(re.sub(r"<[^>]+>", " ", t))
    return re.sub(r"\s+", " ", t).strip()[:4000]
def slug(s): return (re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:60] or "recipe")
def score_of(txt):
    m = re.search(r"SCORE\s*[:=]\s*(\d+)", txt, re.I) or re.search(r"\b(10|[1-9])\s*/\s*10\b", txt) or re.search(r"\b(10|[1-9])\b", txt)
    return int(m.group(1)) if m else 0
def claim(job):
    for f in sorted(glob.glob(f"{T.Q}/todo/*.json")):
        t = json.load(open(f))
        if t.get("job", {"lead": "plan"}.get(t.get("role"), t.get("role"))) == job:   # old queue files said role "lead"
            os.rename(f, f"{T.Q}/doing/{t['id']}.json"); return t
def done(t, result):
    os.remove(f"{T.Q}/doing/{t['id']}.json"); t["result"] = result; T.save("done", t)

def do_url(url, parent):
    log("extract", url)
    try: page = fetch(url)
    except Exception as e: log("fetch failed", url, e); return None
    facts = ask("extract", f"Source URL: {url}\nPage text:\n{page}\n\nOutput JSON: {{url, title, author, date, facts:[...]}}. Copy facts, do not invent.")
    note = ""; recipe = ""; sc = 0
    for attempt in range(RETRIES + 1):
        log("recipe", url, "try", attempt + 1)
        recipe = ask("recipe", f"Source URL: {url}\nFacts:\n{facts}\n{note}\nWrite a recipe .md under 300 words: Title, Problem, Solution, Commands, Source ({url}). Keep every link.")
        verdict = ask("check", f"Recipe:\n{recipe}\n\nFacts from {url}:\n{facts}\n\nScore 1-10 against: " + ", ".join(CFG.get("eeat", {}).get("checks", [])) + ". First line: SCORE: N. Then the failed checks and the fix.")
        sc = score_of(verdict); log("check score", sc)
        if sc >= MIN: break
        note = f"The check scored the last draft {sc}/10. Fix this:\n{verdict}"
    title = (re.search(r"^#*\s*(?:Title:)?\s*(.+)$", recipe, re.M) or [None, url])[1]
    path = f"references/{slug(title)}-{int(time.time())}.md"
    open(path, "w").write(recipe.strip() + f"\n\nSource: {url}\nScore: {sc}/10\n")
    return path, title.strip()[:80], sc
def do_plan(t):
    urls = re.findall(r"https?://[^\s,|<>\"']+", t["text"])
    log("plan task", t["id"], len(urls), "links")
    made = [r for r in (do_url(u, t["id"]) for u in urls) if r]
    if not made: done(t, "no recipe"); return
    summary = ask("plan", "Task: " + t["text"] + "\nRecipes:\n" + "\n".join(f"- {p} ({s}/10): {open(p).read()[:600]}" for p, _, s in made) + "\nWrite a short plan: what was learned and the next step.")
    out = f"output/{t['id']}.md"
    open(out, "w").write(f"# {t['text']}\n\n{summary}\n\n## Recipes\n" + "\n".join(f"- {p} | {s}/10" for p, _, s in made) + "\n")
    with open("INDEX.md", "a") as f:
        f.write(f"{out} | {made[0][1]} (+{len(made)-1} more) | {max(s for _,_,s in made)}\n" if len(made) > 1 else f"{made[0][0]} | {made[0][1]} | {made[0][2]}\n")
    done(t, out); log("plan wrote", out)

def main():
    once = "--once" in sys.argv
    log("worker up;", len(MODELS), "models, levels", [m.get("level") for m in MODELS], "; rules RULES.md; notes my-knowledge/")
    while True:
        t = claim("plan")
        if t:
            try: do_plan(t)
            except Exception as e:
                log("task failed, back to todo:", e)
                os.rename(f"{T.Q}/doing/{t['id']}.json", f"{T.Q}/todo/{t['id']}.json"); time.sleep(30)
        elif once: return
        else: time.sleep(5)
def stop_all():
    for _, (p, proc) in list(LOADED.items()):
        try: proc.terminate()
        except Exception: pass
if __name__ == "__main__":
    try: main()
    finally: stop_all()
