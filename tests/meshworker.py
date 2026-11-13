"""2.5.0 Q: the role-free mesh worker. A fake llama-server per model answers with its own name; the test checks that
each job goes to the lightest model at or above its level, that a weak answer moves up a level, that one model alone
does every job, that keep_loaded=1 keeps one server up, and that old "lead" queue files still run.
Run: python3 tests/meshworker.py"""
import json, os, shutil, subprocess, sys, tempfile, textwrap
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "out/assets/www_parallel/mesh-v2")
fails = 0
def ok(c, n, x=""):
    global fails
    print(("ok   " if c else "FAIL ") + n + (("  | " + str(x)) if x != "" else "")); fails += 0 if c else 1
FAKE = textwrap.dedent('''
    import http.server, json, sys
    name = sys.argv[sys.argv.index("-m") + 1].split("/")[-1]; port = int(sys.argv[sys.argv.index("--port") + 1])
    class H(http.server.BaseHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self): self.send_response(200); self.end_headers(); self.wfile.write(b"ok")
        def do_POST(self):
            n = int(self.headers["Content-Length"]); self.rfile.read(n)
            txt = "x" if "weak" in name else ("SCORE: 9 answer from " + name + " with enough words to count")
            b = json.dumps({"choices": [{"message": {"content": txt}}]}).encode()
            self.send_response(200); self.end_headers(); self.wfile.write(b)
    http.server.HTTPServer(("127.0.0.1", port), H).serve_forever()
''')
def run(models, keep=1, port=18190):
    d = tempfile.mkdtemp(); w = os.path.join(d, "mesh"); shutil.copytree(SRC, w)
    fake = os.path.join(d, "fake.py"); open(fake, "w").write(FAKE)
    llama = os.path.join(d, "llama-server"); open(llama, "w").write("#!/bin/sh\nexec " + sys.executable + " " + fake + ' "$@"\n'); os.chmod(llama, 0o755)
    cfg = json.load(open(os.path.join(w, "mesh.json"))); cfg["models"] = models; cfg["keep_loaded"] = keep; cfg["port"] = port
    json.dump(cfg, open(os.path.join(w, "mesh.json"), "w"))
    code = textwrap.dedent('''
        import sys, os; sys.argv = ["worker.py"]; os.environ["LLAMA"] = %r
        import worker as W
        out = {}
        for job in ("extract", "recipe", "check", "plan"): out[job] = W.ask(job, "hello").split("from ")[-1].split(" ")[0]
        out["loaded"] = len(W.LOADED); W.stop_all(); print("RESULT" + __import__("json").dumps(out))
    ''' % llama)
    r = subprocess.run([sys.executable, "-c", code], cwd=w, capture_output=True, text=True, timeout=180, env=dict(os.environ, LLAMA=llama))
    line = [l for l in r.stdout.splitlines() if l.startswith("RESULT")]
    shutil.rmtree(d, ignore_errors=True)
    return json.loads(line[0][6:]) if line else {"err": r.stdout[-400:] + r.stderr[-400:]}
M = lambda f, lv: {"file": "/m/" + f, "level": lv, "ctx": 2048, "threads": 2}
r = run([M("small.gguf", 1), M("mid.gguf", 2), M("big.gguf", 4)])
ok(r.get("extract") == "small.gguf" and r.get("recipe") == "mid.gguf" and r.get("check") == "big.gguf" and r.get("plan") == "big.gguf", "each job goes to the lightest model at or above its level", r)
ok(r.get("loaded") == 1, "keep_loaded 1: one llama-server up at a time", r.get("loaded"))
r = run([M("only.gguf", 2)])
ok(all(r.get(j) == "only.gguf" for j in ("extract", "recipe", "check", "plan")), "one model alone does every job", r)
r = run([M("weak.gguf", 1), M("strong.gguf", 3)])
ok(r.get("extract") == "strong.gguf", "a weak answer moves the job up a level", r)
r = run([M("a.gguf", 1), M("b.gguf", 2)], keep=2)
ok(r.get("loaded") == 2, "keep_loaded 2 keeps two models up", r.get("loaded"))
# old queue files (role "lead") still run as plan
sys.path.insert(0, SRC)
d = tempfile.mkdtemp(); shutil.copytree(SRC, os.path.join(d, "m")); q = os.path.join(d, "m", "queue", "todo"); os.makedirs(q, exist_ok=True)
json.dump({"id": "1", "role": "lead", "text": "x"}, open(os.path.join(q, "1.json"), "w"))
r2 = subprocess.run([sys.executable, "task.py", "claim", "plan"], cwd=os.path.join(d, "m"), capture_output=True, text=True)
ok('"id": "1"' in r2.stdout, "an old queue file (role lead) is claimed as plan", r2.stdout.strip()[:80])
shutil.rmtree(d, ignore_errors=True)
txt = "".join(open(os.path.join(SRC, f)).read() for f in os.listdir(SRC) if f.endswith((".py", ".sh", ".json", ".md")))
ok(not any(w in txt for w in ("Scout", "Scribe", "8081", "models2", "Phi-4-mini-instruct", "Qwen3-4B-Q4")), "no role names, fixed ports or fixed model files in mesh-v2")
sys.exit(1 if fails else 0)
