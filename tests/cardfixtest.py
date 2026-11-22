#!/usr/bin/env python3
"""tools/card_fix.py without any API: the tree is read from ONE_TREE.md, a refused card is tried again with its reasons,
a branch line is replaced or added, and a new card keeps its "model, not tested" mark and may not carry a URL.
python3 tests/cardfixtest.py"""
import os, sys, tempfile, types
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tools"))
import card_fix as cf, card_review as cr  # noqa: E402

fails = 0
def ok(c, name, x=""):
    global fails
    print(("ok   " if c else "FAIL ") + name + ("  | %s" % (x,) if x and not c else "")); fails += 0 if c else 1

tree = cf.load_tree()
ok(tree.get("5.6") == "5.6 Termux and Android Linux" and tree.get("13.6") == "13.6 Value creation and delivery" and "9.3" in tree and "9.4" not in tree,
   "the tree's branches are numbered as ONE_TREE.md draws them", list(tree.items())[:3])

seen = []
def attempt(it, prev):
    seen.append(prev and prev["why"])
    return {"draft": {"n": len(seen)}, "why": [] if prev else ["no steps"], "passed": bool(prev)}
with tempfile.TemporaryDirectory() as d:
    a = types.SimpleNamespace(rounds=3, workers=1)
    cf.rounds(a, os.path.join(d, "x.jsonl"), [{"id": "c1", "sha": "s"}], attempt, "t")
    row = cr.jl_read(os.path.join(d, "x.jsonl"))["c1"]
ok(seen == [None, ["no steps"]] and row["passed"] and row["round"] == 2, "a refused card is tried again with its reasons, then stops", seen)

body = "# T\n- **Problem:** p\n- **Branch:** 5.9 Linux shell scripting\n\n## Notes\nx"
ok(cf.with_branch(body, tree["5.6"]).count("Branch") == 1 and "- **Branch:** 5.6 Termux" in cf.with_branch(body, tree["5.6"]), "a wrong branch label is replaced")
ok(cf.with_branch("# T\n- **Problem:** p\n\n## Notes\nx", tree["5.6"]) == "# T\n- **Problem:** p\n- **Branch:** 5.6 Termux and Android Linux\n\n## Notes\nx", "a missing branch goes before the sections")

it = {"id": "g5-6-x", "code": "5.6", "title": "How pkg upgrade works in Termux", "kind": "fix"}
d = {"question": "How do I upgrade every package in Termux?", "also_asked": [], "answer": "Run `pkg upgrade`, which refreshes the lists and upgrades every installed package.",
     "problem": "Packages are out of date.", "symptoms": "", "steps": ["Run `pkg upgrade`."], "verify": "", "why": "", "sources": ["Termux Wiki"]}
text = cf.new_card(it, d, tree)
ok(cf.MODEL_MARK in text and "- **Branch:** 5.6 Termux and Android Linux" in text and cf.new_checks(it, d, text, set()) == [], "a new card passes and keeps its model mark", cf.new_checks(it, d, text, set()))
d2 = dict(d, sources=["https://wiki.termux.com"])
ok(any("URL" in b for b in cf.new_checks(it, d2, cf.new_card(it, d2, tree), set())), "a new card with a URL is refused")
print("all ok" if not fails else "%d FAILED" % fails); sys.exit(1 if fails else 0)
