#!/usr/bin/env python3
"""tools/qa_eval.py against a local stand-in API (no key, no network): every file is asked bare and with its card, the run
resumes without asking again (an answer the API never gave is asked again), and the summary over all files counts per
branch and lists every card miss. The judge grades only after its test: a judge that passes wrong answers is not used.
python3 tests/qaevaltest.py"""
import json, os, subprocess, sys, tempfile, threading, http.server

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fails = 0
def ok(c, name, x=""):
    global fails
    print(("ok   " if c else "FAIL ") + name + ("  | %s" % (x,) if x and not c else "")); fails += 0 if c else 1

import re
CALLS, JUDGE = [], {"lenient": False, "calls": 0}
def judge_reply(u):
    """the stand-in judge: a fact holds when its marker (z1, z2 ...) is in the answer as z-1, z-2 ...; a wrong answer is
    claimed when the answer says WRONG. With lenient on it says yes to everything (a judge that must not be trusted)."""
    m = re.search(r"Answer:\n(.*?)\n\nKey facts:\n(.*?)\n\nWrong answers:\n(.*)", u, re.S)
    ans, facts, wrong = m.group(1), [l for l in m.group(2).split("\n") if l.strip()], [l for l in m.group(3).split("\n") if l.strip() and l != "(none)"]
    if JUDGE["lenient"]: return {"facts": [{"stated": True, "quote": ans[:24]} for _ in facts], "wrong": [False] * len(wrong)}
    if JUDGE.get("invent"): return {"facts": [{"stated": True, "quote": "the rule of z1 holds"} for _ in facts], "wrong": [False] * len(wrong)}
    def has(f): mk = re.search(r"z(\d+)", f); return bool(mk) and ("z-" + mk.group(1) + " rule") in ans
    return {"facts": [{"stated": has(f), "quote": ("z-" + re.search(r"z(\d+)", f).group(1) + " rule") if has(f) else ""} for f in facts], "wrong": ["WRONG" in ans for _ in wrong]}
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self): self.send_response(404); self.end_headers()
    def do_POST(self):
        b = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        u = b["messages"][1]["content"]
        if b.get("response_format"):
            JUDGE["calls"] += 1
            out = json.dumps({"choices": [{"message": {"content": json.dumps(judge_reply(u))}}], "usage": {}}).encode()
            self.send_response(200); self.send_header("Content-Type", "application/json"); self.end_headers(); self.wfile.write(out); return
        CALLS.append(u)
        z = re.search(r"Question: .*?\bz(\d+)\b", u) or re.search(r"^.*?\bz(\d+)\b", u)
        if z and "CARD" in u:
            out = json.dumps({"choices": [{"message": {"content": "It follows the z-%s rule, as the source says." % z.group(1)}}], "usage": {}}).encode()
            self.send_response(200); self.send_header("Content-Type", "application/json"); self.end_headers(); self.wfile.write(out); return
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

    # the judge, tested first
    zs = [{"id": "z-%d" % i, "branch": "9.9 Test", "kind": "concept", "answer_type": "text", "question": "What does rule z%d say?" % i,
           "answer": "It follows the z-%d rule." % i, "key_facts": ["the rule of z%d" % i], "wrong_answers": ["WRONG: no rule applies"],
           "card": {"title": "Rule z%d" % i, "steps": ["Read the rule."], "verify": "v"},
           "source": {"publisher": "Test", "quote": "The z-%d law holds." % i}} for i in range(1, 9)]
    fz, outz = os.path.join(d, "qa_z.jsonl"), os.path.join(d, "resz")
    with open(fz, "w") as f: f.write("".join(json.dumps(x) + "\n" for x in zs))
    open(f2, "w").write(json.dumps(item("5.6-2", "5.6 Termux", "How do I keep Termux awake?", ["termux-wake-lock"])) + "\n")
    zcmd = [sys.executable, os.path.join(ROOT, "tools", "qa_eval.py"), fz, f2, "--base-url", base, "--model", "stub", "--out", outz, "--workers", "2", "--judge", "--calib", "8"]
    JUDGE["lenient"] = True
    r = subprocess.run(zcmd, capture_output=True, text=True, cwd=ROOT)
    cal = json.load(open(os.path.join(outz, "judge-calibration.json")))
    ok(r.returncode == 0 and not cal["ok"] and cal["wrong_pass"] > 0.5 and "NOT trusted" in r.stdout, "a judge that passes wrong answers fails its test", r.stdout[-300:])
    rep = open(os.path.join(outz, "all.stub.md")).read()
    ok("by code only: the judge failed its test" in rep and "- card: 0/9 (0%) (by the judge: 0)" in rep, "and grading stays code only (no pass by the judge)", rep[:400])
    os.remove(os.path.join(outz, "judge-calibration.json")); JUDGE["lenient"] = False
    for fn in os.listdir(outz): os.remove(os.path.join(outz, fn))
    r = subprocess.run(zcmd, capture_output=True, text=True, cwd=ROOT)
    cal = json.load(open(os.path.join(outz, "judge-calibration.json")))
    ok(cal["ok"] and cal["verified_pass"] == 1 and cal["wrong_pass"] == 0 and cal["other_pass"] == 0, "a judge that tells right from wrong passes its test", json.dumps({k: cal[k] for k in ("verified_pass", "wrong_pass", "other_pass")}))
    rep = open(os.path.join(outz, "all.stub.md")).read()
    ok("- card: 8/9 (89%) (by the judge: 8)" in rep and "then the judge stub" in rep, "then answers in other words pass by the judge, the report says so", rep[:500])
    zc = [c for c in CALLS if "rule z1" in c and "CARD" in c]
    ok(zc and 'Source (Test): "The z-1 law holds."' in zc[-1], "an item without a library card gets its card and its verified source quote")
    # a judge that says yes with a quote that is not in the answer is not believed
    JUDGE["invent"] = True; os.remove(os.path.join(outz, "judge-calibration.json"))
    for fn in os.listdir(outz): os.remove(os.path.join(outz, fn))
    r = subprocess.run(zcmd, capture_output=True, text=True, cwd=ROOT)
    cal = json.load(open(os.path.join(outz, "judge-calibration.json")))
    ok(cal["verified_pass"] == 0 and cal["wrong_pass"] == 0 and not cal["ok"], "a yes whose quote is not in the answer counts as no", json.dumps({k: cal[k] for k in ("verified_pass", "wrong_pass")}))
    JUDGE["invent"] = False; os.remove(os.path.join(outz, "judge-calibration.json"))
    for fn in os.listdir(outz): os.remove(os.path.join(outz, fn))
    subprocess.run(zcmd, capture_output=True, text=True, cwd=ROOT)
    n0 = JUDGE["calls"]; subprocess.run(zcmd, capture_output=True, text=True, cwd=ROOT)
    ok(JUDGE["calls"] == n0, "the judge's test is done once (kept with the results), nothing is graded again")
    # a strict judge (passes few right answers, no wrong ones) is used under a lower bar, without a new test; the report says lower bound
    cp = os.path.join(outz, "judge-calibration.json"); cal = json.load(open(cp)); cal.update(verified_pass=0.55, ok=False); json.dump(cal, open(cp, "w"))
    r = subprocess.run(zcmd + ["--regrade"], capture_output=True, text=True, cwd=ROOT)
    ok("NOT trusted" in r.stdout and "nothing graded again" in r.stderr, "a stored 55% judge stays out at the default 80% bar, and a regrade then changes nothing", r.stdout[:300])
    n0 = JUDGE["calls"]; r = subprocess.run(zcmd + ["--regrade", "--calib-pass", "0.5"], capture_output=True, text=True, cwd=ROOT)
    rep = open(os.path.join(outz, "all.stub.md")).read()
    ok("the judge is used" in r.stdout and "lower bound" in rep and "(by the judge: 0)" not in rep.split("- card:")[1][:40],
       "at --calib-pass 0.5 the same stored test lets it grade, and the report calls the scores a lower bound", r.stdout[:300] + rep[:300])
    r = subprocess.run(zcmd + ["--regrade", "--no-judge-think"], capture_output=True, text=True, cwd=ROOT)
    ok(os.path.exists(os.path.join(outz, "judge-calibration-nothink.json")) and json.load(open(cp))["think"] is True,
       "a judge without thinking gets its own test; the thinking judge's test stays", r.stdout[:300])
    r = subprocess.run(zcmd + ["--regrade", "--calib-pass", "0.5"], capture_output=True, text=True, cwd=ROOT)
    rep = open(os.path.join(outz, "all.stub.md")).read()
    card1 = rep.split("- card:")[1].split("\n")[0]
    n0 = JUDGE["calls"]; r = subprocess.run(zcmd + ["--regrade", "--calib-pass", "0.5", "--files-at-once", "2"], capture_output=True, text=True, cwd=ROOT)
    rep = open(os.path.join(outz, "all.stub.md")).read()
    ok(JUDGE["calls"] == n0 and "already graded by this judge" in r.stdout and rep.split("- card:")[1].split("\n")[0] == card1,
       "a stopped or repeated regrade asks the judge nothing twice (two files at once), same scores", r.stdout[-400:])

    # an answer the API never gave is asked again
    rp = os.path.join(out, "qa_b.stub.jsonl"); rows = [json.loads(l) for l in open(rp)]
    for x in rows: x["answer"] = None
    open(rp, "w").write("".join(json.dumps(x) + "\n" for x in rows))
    n0 = len(CALLS); subprocess.run(cmd, capture_output=True, text=True, cwd=ROOT)
    ok(len(CALLS) - n0 == len(rows), "rows without an answer are asked again", len(CALLS) - n0)
    for x in rows: x["answer"] = None
    open(rp, "w").write("".join(json.dumps(x) + "\n" for x in rows))
    n0 = len(CALLS); subprocess.run(cmd + ["--regrade"], capture_output=True, text=True, cwd=ROOT)
    ok(len(CALLS) == n0, "--regrade only grades what is stored: it asks nothing new", len(CALLS) - n0)

srv.shutdown()
print("%d failed" % fails if fails else "all passed")
sys.exit(1 if fails else 0)
