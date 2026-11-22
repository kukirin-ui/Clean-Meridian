#!/usr/bin/env python3
"""tools/card_review.py and the reviewed/ layer of knowledge/pack/build_knowledge.py, without any API.
The header goes on top and the card's own text stays exactly as it was; the code checks refuse anything the card does not
say (a flag, a number, a path, a source), a vague answer and a left-out source; a reviewed card replaces the card's text in
the pack with the same id, status and helper area, and deleting it brings the original back.
python3 tests/cardreviewtest.py"""
import contextlib, io, os, shutil, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
sys.path.insert(0, os.path.join(ROOT, "knowledge", "pack"))
import card_review as cr  # noqa: E402
import build_knowledge as bk  # noqa: E402

fails = 0
def ok(c, name, x=""):
    global fails
    print(("ok   " if c else "FAIL ") + name + (("  | " + str(x)) if x and not c else ""))
    fails += 0 if c else 1

CARD = {"id": "z01-test", "kind": "fix", "status": "inbox", "sha": "x", "body": (
    "# Z01. Termux: llama-server slow on 8 threads\n- **Problem:** decode is slow with `-t 8` on a phone.\n"
    "- **Steps:**\n  1. Run `llama-bench -m model.gguf -t 2 -ngl 99`.\n- **Verify:** tg128 t/s goes up.\n"
    "- **Proof:** 45 t/s with -t 2 on a Galaxy S26.\n- **Used:** https://x.com/termuxSolutions/status/2117967295716688247")}
GOOD = {"question": "Why is llama-server slow with 8 threads on my phone?", "also_asked": ["llama.cpp slow -t 8 phone"],
        "answer": "Big.LITTLE cores hold the fast ones back: use fewer threads with the GPU, `llama-bench -m model.gguf -t 2 -ngl 99`.",
        "how_we_know": "Proof on a Galaxy S26: 45 t/s with -t 2.", "sources": ["https://x.com/termuxSolutions/status/2117967295716688247"], "doubts": []}

def bad(**over):
    d = dict(GOOD); d.update(over); return cr.checks(CARD, d)

ok(cr.checks(CARD, GOOD) == [], "a header that only says what the card says passes", cr.checks(CARD, GOOD))
ok(any("not in the card: --mlock" in b for b in bad(answer=GOOD["answer"] + " Add --mlock.")), "an invented flag is refused")
ok(any("not in the card" in b and "512" in b for b in bad(answer=GOOD["answer"] + " Set the context to 512.")), "an invented number is refused")
ok(any("not in the card" in b for b in bad(how_we_know="Tested on Android 17.0 by the owner.")), "an invented test or version is refused")
ok(any("avoids" in b for b in bad(answer="NO CARD for this, see the steps in the card for details please.")), "an answer that avoids the question is refused")
ok(any("sources left out" in b for b in bad(sources=[])), "a source the card cites cannot be left out")
ok(any("not English" in b for b in bad(answer=GOOD["answer"] + " 刷机")), "Chinese in the header is refused")
ok(any("question" in b for b in bad(question="llama slow")), "the question must be a question")
text = cr.block(CARD, GOOD)
ok(text.endswith(CARD["body"].split("\n", 1)[1]) and text.startswith(CARD["body"].split("\n", 1)[0] + "\n- **Question:**"), "the header goes under the title; the card's text follows unchanged")

# the reviewed/ layer of the builder
tmp = tempfile.mkdtemp()
try:
    def build(reviewed):
        bk.cards.clear(); bk.REVIEWED = reviewed
        with contextlib.redirect_stdout(io.StringIO()): bk.main(True)
        return {c["id"]: c for c in bk.cards}
    before = build(os.path.join(tmp, "none"))
    k = before["k06-python-loop-one-past-the-end"]
    c = dict(id=k["id"], kind="fix", status=k["status"], sha="x", body=k["body"])
    d = dict(GOOD, question="Why does range(len(x) + 1) give an IndexError?", answer="It reaches the index len(x): use `range(len(x))`.",
             how_we_know=cr.NOT_RECORDED, sources=[])
    os.makedirs(os.path.join(tmp, "rev"))
    open(os.path.join(tmp, "rev", k["id"] + ".md"), "w").write(cr.block(c, d))
    after = build(os.path.join(tmp, "rev"))
    a = after[k["id"]]
    ok("- **Question:** Why does range" in a["body"] and a["status"] == k["status"] and a["area"] == k["area"] == "coding" and a["icm"]["method"] == k["icm"]["method"],
       "a reviewed card replaces the text, same status, helper area and steps", (a["status"], a["area"]))
    ok(len(after) == len(before) and all(after[i]["body"] == before[i]["body"] for i in before if i != k["id"]), "no other card changes")
    os.remove(os.path.join(tmp, "rev", k["id"] + ".md"))
    ok(build(os.path.join(tmp, "rev"))[k["id"]]["body"] == k["body"], "deleting the reviewed file brings the original back")
    open(os.path.join(tmp, "rev", "no-such-card.md"), "w").write("# X\n- **Problem:** y\n")
    try: build(os.path.join(tmp, "rev")); ok(False, "a reviewed file for an unknown id stops the build")
    except AssertionError: ok(True, "a reviewed file for an unknown id stops the build")
finally:
    shutil.rmtree(tmp)


# ---- v2
ok(cr.parse_json(r'{"a":"Get-FileHash .\filename.iso"}') == {"a": "Get-FileHash .\\filename.iso"}, "a backslash the model left unescaped is put back")
ok(cr.tokens("see https://github.com/bkerler/mtkclient` and https://openstax.org/books/x/pages/6-5") ==
   {"https://github.com/bkerler/mtkclient", "https://openstax.org/books/x/pages/6-5"}, "a URL loses its closing backtick and yields no path token")
ok(cr.norm('[\\"\']') == cr.norm('["\']'), "JSON quoting backslashes do not count as content")
m = {"kind": "method", "body": "# 05.C.X\n## Method\nDo it.", "id": "05.C.X"}
ok(cr.method_how(m, {"how_we_know": "Tested on many phones."})["how_we_know"] == cr.NOT_RECORDED, "a recipe that records nothing gets Not recorded from code")
m2 = dict(m, body=m["body"] + "\n## Sources\n- a book")
ok(cr.method_how(m2, {"how_we_know": "From a book."})["how_we_know"] == "From a book.", "a recipe with its own record keeps the model's line")
big = {"kind": "fix", "body": "# T\n- **Problem:** " + "x " * 2000}
ok(cr.room(big) > cr.CARD_CHARS and cr.room({"kind": "fix", "body": "# T\n- **Problem:** p"}) == cr.CARD_CHARS, "a card already long may stay about as long")
print("all ok" if not fails else "%d FAILED" % fails)
sys.exit(1 if fails else 0)
