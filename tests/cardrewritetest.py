#!/usr/bin/env python3
"""tools/card_rewrite.py without any API: a rewrite that carries every step passes; a dropped step, a changed command, an
invented flag and a problem that lost its search words are refused; record lines and ## sections stay as they were.
python3 tests/cardrewritetest.py"""
import os, re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tools"))
import card_rewrite as cw, card_review as cr  # noqa: E402

fails = 0
def ok(c, name, x=""):
    global fails
    print(("ok   " if c else "FAIL ") + name + ("  | %s" % (x,) if x and not c else "")); fails += 0 if c else 1

allc = {x["id"]: x for x in cr.load_cards()}   # load once: the builder keeps its cards between calls
c = allc["a2-rk3528-tv-box-stuck-in-maskrom"]
_, content, keep, sec = cw.split(c["body"])
lines = [re.sub(r"^\s*(- \*\*[A-Za-z ]+:\*\*|\d+\.)\s*", "", l).strip() for l in content.split("\n")]
good = {"question": "How do I get an RK3528 TV box out of maskrom when it has no loader?", "also_asked": ["rk3528 stuck in maskrom"],
        "answer": "Build the loader with boot_merger from rkbin, load it with upgrade_tool, back up, then flash UL.",
        "problem": "An RK3528 Android TV box is stuck in maskrom with no loader.", "symptoms": "", "steps": [l for l in lines if l],
        "verify": "", "why": "", "how_we_know": cr.NOT_RECORDED, "sources": re.findall(r"https?://[^\s<>\"')\];,]+", c["body"]), "doubts": []}
ok(cw.checks(c, good) == [], "a rewrite that carries every step and fact passes", cw.checks(c, good))
s = list(good["steps"]); del s[1]
ok(any(b.startswith("dropped from the card") for b in cw.checks(c, dict(good, steps=s))), "a dropped step is refused")
s = [x.replace("upgrade_tool PL", "upgrade_tool UL") for x in good["steps"]]
ok(any("upgrade_tool pl" in b for b in cw.checks(c, dict(good, steps=s))), "a changed command is refused")
ok(any("--force-erase" in b for b in cw.checks(c, dict(good, answer=good["answer"] + " Add --force-erase."))), "an invented flag is refused")
ok(any("search words" in b for b in cw.checks(c, dict(good, problem="As described.", question="How do I fix this?", answer="Follow the card's steps in order to solve it.", also_asked=[]))), "a problem that lost its search words is refused")
ok(cw.checks(c, dict(good, question=good["question"][:-1] + ".")) == [] and "maskrom when it has no loader?\n" in cw.render(c, dict(good, question=good["question"][:-1])), "a question without its ? gets one instead of being refused")
new = cw.render(c, good)
ok(new.startswith(c["body"].split("\n", 1)[0] + "\n- **Question:**") and keep in new and sec in new and "- **Steps:**\n  1. " in new, "title, record lines and ## sections stay; steps are numbered")

# ---- v2 (the first real run: 400 of 498 cards refused, mostly by the reviewer listing the new layout as "added")
ok(cw.real_items(["Question; Also asked as; How we know", "Steps 1-6 (numbered)", "How we know: Not recorded in the card",
                  "Answer summarizing the old card's fix", "Open line warning about a gap"], c["body"]) == [],
   "the reviewer's layout items (field names, numbering, Open) are not refusals")
ok(cw.real_items(["Run `upgrade_tool XX now`", "Adds a claim that the eMMC must be replaced"], c["body"]) ==
   ["Run `upgrade_tool XX now`", "Adds a claim that the eMMC must be replaced"], "a really new command or claim still is")
n = allc["n42-what-a-diode-does"]
_, ncontent, nkeep, _ = cw.split(n["body"])
ok(all(k in nkeep for k in ("- **Example:**", "- **Common mistakes:**", "- **Check yourself:**", "- **Sources:**")) and "Common mistakes" not in ncontent,
   "Example, Common mistakes, Check yourself and the card's Sources are kept as they are")
nd = dict(good, steps=["x"], sources=["Somebody's book"])
r = cw.render(n, nd)
ok(r.count("- **Sources:**") == 1 and "The Art of Electronics" in r and "Somebody's book" not in r, "a card with its own Sources line keeps it and gets no second one")
ok(cw.real_items(["Common mistakes; Check yourself"], r) == [] and cw.real_items(["Stop when: the count matches"], r) != [],
   "a dropped section that is kept is not a refusal; a really dropped line is")
leak = dict(good, doubts=["The card does not say which user this needs; check `pm list users` first."])
ok(any("pm list users" in b for b in cw.checks(c, leak)), "a command in the Open line must come from the card")
ok("pm list users" not in cw.W_SYSTEM, "the prompt no longer carries the example the model copied into unrelated cards")
# a rewrite without a Verify keeps the line as UNFILLED (the PyMuPDF note lost "Verify: UNFILLED" in the first run)
ok("- **Verify:** UNFILLED" in cw.render(c, dict(good, verify="")), "a card without a Verify still gets Verify: UNFILLED")
print("all ok" if not fails else "%d FAILED" % fails); sys.exit(1 if fails else 0)
