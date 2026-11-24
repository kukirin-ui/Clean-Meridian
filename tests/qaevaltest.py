#!/usr/bin/env python3
"""tools/qa_eval.py against a local stand-in API (no key, no network): every file is asked bare and with its card, the run
resumes without asking again, and the summary over all files counts per branch and lists every card miss.
python3 tests/qaevaltest.py"""
import json, os, subprocess, sys, tempfile, threading, http.server

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fails = 0
def ok(c, name, x=""):
    global fails
    print(("ok   " if c else "FAIL ") + name + ("  | %s" % (x,) if x and not c else "")); fails += 0 if c else 1

CALLS = []
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self): self.send_response(404); self.end_headers()
    def do_POST(self):
        b = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        u = b["messages"][1]["content"]
        CALLS.append(u)
        txt = "I don't know." if "CARD:" not in u else ("Use A = P(1 + r/n)^(nt) with r as a decimal, n periods per year, t years; "
                                                        "interest is earned on previously added interest." if "compound" in u else "No idea.")
        out = json.dumps({"choices": [{"message": {"content": txt}}], "usage": {"prompt_tokens": 7, "completion_tokens": 3}}).encode()
        self.send_response(200); self.send_header("Content-Type", "application/json"); self.end_headers(); self.wfile.write(out)

srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H)
threading.Thread(target=srv.serve_forever, daemon=True).start()
base = "http://127.0.0.1:%d/v1" % srv.server_port

def item(i, branch, q, facts):
    return {"id": i, "branch": branch, "kind": "howto", "answer_type": "text", "question": q, "key_facts": facts,
            "wrong_answers": [], "card": {"title": "t", "steps": ["s"], "verify": "v"}}

with tempfile.TemporaryDirectory() as d:
    f1, f2, out = os.path.join(d, "qa_a.jsonl"), os.path.join(d, "qa_b.jsonl"), os.path.join(d, "res")
    with open(f1, "w") as f:
        f.write(json.dumps(item("1.1-1", "1.1 Logic", "How do I calculate compound interest?",
                                ["A = P(1 + r/n)^(nt)", "r as a decimal, n periods per year, t years"])) + "\n")
    with open(f2, "w") as f:
        f.write(json.dumps(item("5.6-1", "5.6 Termux", "How do I keep Termux awake?", ["termux-wake-lock"])) + "\n")
    cmd = [sys.executable, os.path.join(ROOT, "tools", "qa_eval.py"), f1, f2, "--base-url", base, "--model", "stub", "--out", out, "--workers", "2"]
    r = subprocess.run(cmd, capture_output=True, text=True, cwd=ROOT)
    ok(r.returncode == 0, "the run over two files finishes", r.stderr[-400:])
    ok(len(CALLS) == 4, "each item is asked bare and with its card", len(CALLS))
    rep = open(os.path.join(out, "all.stub.md")).read()
    ok("**1.1 Logic**: bare 0/1 (0%) · card 1/1 (100%)" in rep and "**5.6 Termux**: bare 0/1 (0%) · card 0/1 (0%)" in rep,
       "the summary scores each branch bare vs card", rep)
    ok("- bare answers that said \"I don't know\": 2" in rep, "a refusal is counted as such", rep)
    miss = [json.loads(l) for l in open(os.path.join(out, "all.stub.card_misses.jsonl"))]
    ok([m["id"] for m in miss] == ["5.6-1"] and miss[0]["card"]["title"] == "t" and "termux-wake-lock" in miss[0]["why"],
       "the card misses list the card, the answer and what was missing", miss)
    r = subprocess.run(cmd, capture_output=True, text=True, cwd=ROOT)
    ok(r.returncode == 0 and len(CALLS) == 4, "a second run asks nothing again (resumable)", len(CALLS))
    ok("bare 0/1 (0%) · card 1/1 (100%)" in open(os.path.join(out, "all.stub.md")).read(), "and still reports the stored answers")

srv.shutdown()
print("%d failed" % fails if fails else "all passed")
sys.exit(1 if fails else 0)
