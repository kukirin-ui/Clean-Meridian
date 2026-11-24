#!/usr/bin/env python3
"""tools/qa_gap_check.py: a good item of each pack passes; a duplicate, a fixer question without the error text, a worker
item without a real check, an id outside the pack, a key fact the answer does not say and a quote over 25 words fail.
python3 tests/qagapchecktest.py"""
import copy, json, os, subprocess, sys, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fails = 0
def ok(c, name, x=""):
    global fails
    print(("ok   " if c else "FAIL ") + name + ("  | %s" % (x,) if x and not c else "")); fails += 0 if c else 1

FX = {"id": "5.6-3001", "slot": "fixer-shell", "branch": "5.6 Termux and Android Linux", "kind": "howto",
      "question": "pkg install zzqx fails with `E: Unable to locate package zzqx`. What is wrong?", "also_asked": ["unable to locate package zzqx termux"],
      "answer": "The package index is stale or the mirror lacks it, so run pkg update first and then install zzqx again.",
      "answer_type": "text", "key_facts": ["package index is stale", "run pkg update first"], "wrong_answers": ["you need root"],
      "number": None, "source": {"url": "https://wiki.termux.com/wiki/Package_Management", "title": "Package Management", "publisher": "Termux Wiki", "year": 2024, "quote": "Use pkg update to refresh the package lists."},
      "card": {"title": "Fix unable to locate package", "steps": ["pkg update", "pkg install zzqx"], "verify": "command -v zzqx prints a path."},
      "difficulty": 1, "time_sensitive": False, "as_of": "2026-11"}
WK = dict(copy.deepcopy(FX), id="5.6-4001", slot="worker-shell", question="Back up ~/zzproj to the SD card as a dated tar.gz and check it.",
          answer="tar packs the folder into a dated archive and tar -tzf lists it, which proves the archive reads back.",
          key_facts=["tar packs the folder", "tar -tzf lists it"],
          card={"title": "Dated backup", "steps": ["d=$(date +%F)", "tar -czf ~/storage/external-1/zzproj-$d.tar.gz -C ~ zzproj"], "verify": "tar -tzf the archive lists zzproj/ files."})
LL = dict(copy.deepcopy(FX), id="5.4-2001", slot="llm", branch="5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration", kind="fact",
          question="What does the zzq-flag do in llama-server?", answer="It sets the zzq value for the server and keeps it for every request.", key_facts=["sets the zzq value", "keeps it for every request"])
cases = [("fixer", FX, True), ("worker", WK, True), ("llm", LL, True)]
bad = []
b = copy.deepcopy(FX); b["id"] = "5.6-3002"; bad.append(("the same question twice", b))
b = copy.deepcopy(FX); b.update(id="5.6-3003", question="pkg install zzqy says it cannot find zzqy, what now?"); bad.append(("fixer question without the error in backticks", b))
b = copy.deepcopy(WK); b.update(id="5.6-4002", question="Make a dated copy of ~/zzother and check it."); b["card"] = dict(WK["card"], verify="It should be fine."); bad.append(("worker verify without a command", b))
b = copy.deepcopy(LL); b.update(id="5.4-1999", question="What does the zzr-flag do in llama-server?"); bad.append(("id outside the pack", b))
b = copy.deepcopy(LL); b.update(id="5.4-2002", question="What does the zzs-flag do?", key_facts=["sets the zzs value", "restarts the GPU driver"], answer="It sets the zzs value."); bad.append(("a key fact the answer does not say", b))
b = copy.deepcopy(LL); b.update(id="5.4-2003", question="What does the zzt-flag do?", answer="It sets the zzt value.", key_facts=["sets the zzt value"]); b["source"] = dict(LL["source"], quote=" ".join(["word"] * 26)); bad.append(("a quote over 25 words", b))
b = copy.deepcopy(LL); b.update(id="5.4-2004", question="How do I give Termux access to my phone's Download folder?"); bad.append(("a question the library already has", b))
with tempfile.TemporaryDirectory() as d:
    p = os.path.join(d, "qa_test.jsonl")
    open(p, "w").write("".join(json.dumps(x) + "\n" for x in [c[1] for c in cases] + [x for _, x in bad]))
    r = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "qa_gap_check.py"), p], capture_output=True, text=True)
    good = [json.loads(l) for l in open(os.path.join(d, "qa_test.gap_ok.jsonl"))]
    nok = {x["id"]: x["why"] for x in (json.loads(l) for l in open(os.path.join(d, "qa_test.gap_bad.jsonl")))}
    for name, it, _ in cases: ok(any(g["id"] == it["id"] for g in good), "a good %s item passes" % name, nok.get(it["id"]))
    for name, it in bad: ok(it["id"] in nok, "fails: " + name, r.stdout[-300:])
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tools"))
import qa_gap_check as g
ok(not g.similar("What is the difference between HTTP/2 and HTTPS for a phone app?", "what is https"), "a short existing question inside a new one is not a duplicate")
ok(g.similar("termux unable to locate package", "Termux says unable to locate package"), "the same question in other words is a duplicate")
w = {"slot": "worker-shell", "kind": "howto", "question": "q", "card": {"title": "t", "steps": ["rsync -aP src/ dest/"], "verify": "dest matches src and rsync exits 0"}}
ok(not [x for x in g.check(dict(w, id="5.6-4001"), {}, {}, []) if "verify" in x or "step" in x], "one command step and a verify that names the command pass")
print("%d failed" % fails if fails else "all passed")
sys.exit(1 if fails else 0)
