#!/usr/bin/env python3
"""card_rewrite.py - an online model rewrites every card of Meridian's knowledge pack, the same way for all of them:

  # A1. <the card's title, unchanged>
  - **Question:** the question the card answers, as a user types it
  - **Also asked as:** other ways people ask it
  - **Answer:** the direct answer in 1-3 sentences
  - **Problem:** / - **Symptoms:**
  - **Steps:** numbered, one action each, commands in backticks
  - **Verify:** how the user checks it worked
  - **Why it works:**
  - **How we know:** how this answer was reached (tests, proof, who fixed it), or "Not recorded in the card."
  - **Sources:** every URL and document the card cites, or UNFILLED
  <the card's record lines, unchanged: Used, Fixed by, Proof, Tested, Kind, Branch, As of, Source check, and ## sections>

Fix and reference cards (359) are rewritten whole. Method recipes (139, already in sections) get the same Question, Answer,
How we know and Sources added at the end (tools/card_review.py does that part), so their tested procedure stays as written.

Nothing is lost and nothing is added, checked in code before any review: every command, flag, path, version, number and
URL of the old card must be in the new one, and anything in the new one must come from the old one. Then the model reviews
its own rewrite against the old card (dropped, added, changed meaning, clearer?). Passing cards go to ok/, the rest to
owner/ with the reasons. Nothing in the repository changes until "accept".

Run in Termux from the repository (python3, the key in ~/.minicpm_key):
  python3 tools/card_rewrite.py plan
  python3 tools/card_rewrite.py all --limit 20      a trial first
  python3 tools/card_rewrite.py all                every card (run it again after a cut-off: only what is missing is asked)
  python3 tools/card_rewrite.py accept             ok/ cards into knowledge/pack/reviewed/, pack rebuilt; then git diff
Output: ~/meridian-train/rewrite/ (ok/, owner/, report.md). Standard library only.
"""
import argparse, os, re, sys, time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import card_review as cr  # noqa: E402  (cards, API, files, tokens, accept)

KEEP = {"Kind", "Branch", "As of", "Source check", "Used", "Fixed by", "Proof", "Tested", "Proposed category", "Measured",
        "Measured command", "Note", "Area", "Status", "Device", "Version", "Date"}   # record lines: copied as they are

W_SCHEMA = {"type": "object", "additionalProperties": False,
            "required": ["question", "also_asked", "answer", "problem", "symptoms", "steps", "verify", "why", "how_we_know", "sources", "doubts"],
            "properties": {"question": {"type": "string"}, "also_asked": {"type": "array", "items": {"type": "string"}},
                           "answer": {"type": "string"}, "problem": {"type": "string"}, "symptoms": {"type": "string"},
                           "steps": {"type": "array", "items": {"type": "string"}}, "verify": {"type": "string"}, "why": {"type": "string"},
                           "how_we_know": {"type": "string"}, "sources": {"type": "array", "items": {"type": "string"}},
                           "doubts": {"type": "array", "items": {"type": "string"}}}}

W_SYSTEM = """You rewrite one card of the Meridian knowledge library (Android, Termux, local AI, phones, PCs) into one clear
format. The card below is the only truth you have: you cannot browse and must not use anything you know from elsewhere.

Fields, in English:
- question: the one question this card answers, as a real user would type it, naming the device, tool or error.
- also_asked: up to 3 other ways people ask it (other words, a pasted error line, a short form).
- answer: 1-3 sentences that answer the question directly: what is wrong and what fixes it, naming the key command or
  setting. Never "see the steps" or "it depends".
- problem: what goes wrong, from the card. symptoms: what the user sees (errors, behaviour), or "" if the card has none.
- steps: every step of the card in order, one action each, each command in backticks exactly as in the card. A card with
  Diagnose, Method, Fix or Explanation parts: those become steps too. Nothing is left out.
- verify: how the user checks it worked, from the card ("" only if the card has none).
- why: why it works, only what the card says or plainly implies.
- how_we_know: how this answer was reached, only from what the card records (Tested, Proof, Fixed by, Used, measured
  numbers, sources). If it records none of that: Not recorded in the card.
- sources: every URL and named document the card cites, exactly. None: an empty list.
- doubts: anything in the card that looks wrong, outdated, contradictory or cut off. Write it here; never "fix" it in the
  card. Empty list when nothing.

Hard rules: every command, flag, path, package, version, number and URL of the card must appear in your fields, written
exactly the same. Add none that the card does not have. Do not merge two commands into one or split one into two."""

R_SYSTEM = """You review a rewrite of one knowledge card. You get the OLD card and the NEW card. Judge the new one against the
old one only.
The NEW card always has a layout the old one lacks: Question, Also asked as, Answer, Problem, Symptoms, numbered Steps,
Verify, Why it works, How we know, Sources. Those headings, the question and its other phrasings, an Answer that sums up
the old card's own fix, steps that were prose and are now numbered, and "Not recorded in the card" are expected: never
list them as added and never count them against clarity. The lines after Sources (Kind, Status, Source check...) and any
## sections are copied unchanged from the old card.
- dropped: every fact, step, command, flag, number, condition or warning of the old card that the new one lost. [] if none.
- added: every fact, command, flag, number, claim or source in the new card that the old one does not contain. [] if none.
- same_meaning: the new card tells the user to do the same things, in the same order, with the same conditions.
- clearer: the new card is at least as clear and as usable as the old one.
- answer_specific: the Answer names what is wrong and the fix; a vague answer ("check settings", "see steps") is not.
- score: 5 = nothing dropped or added, same meaning, clearer, specific answer. 4 = the same with a small wording problem.
  3 = vaguer or less usable than the old card. 2 = something dropped or changed. 1 = something invented or wrong.
A shorter or vaguer card is worse, not safer."""
R_SCHEMA = {"type": "object", "additionalProperties": False,
            "required": ["dropped", "added", "same_meaning", "clearer", "answer_specific", "score", "reason"],
            "properties": {"dropped": {"type": "array", "items": {"type": "string"}}, "added": {"type": "array", "items": {"type": "string"}},
                           "same_meaning": {"type": "boolean"}, "clearer": {"type": "boolean"}, "answer_specific": {"type": "boolean"},
                           "score": {"type": "integer", "minimum": 1, "maximum": 5}, "reason": {"type": "string"}}}

# --------------------------------------------------------------------------------------------- the old card's parts
def split(body):
    """(title line, content text the model must carry, record lines kept as they are, ## sections kept as they are)"""
    head, _, rest = body.partition("\n")
    sec = ""
    m = re.search(r"^## ", rest, re.M)
    if m: rest, sec = rest[:m.start()], rest[m.start():]
    content, keep, cur = [], [], None
    for line in rest.split("\n"):
        f = re.match(r"^- \*\*([A-Za-z ]+?):\*\*", line)
        if f: cur = "keep" if f.group(1).strip() in KEEP else "content"
        (keep if cur == "keep" else content).append(line)
    return head, "\n".join(content).strip(), "\n".join(l for l in keep if l.strip()), sec.strip()

def question(d):
    """the model sometimes ends a real question with a full stop or nothing: that is not worth refusing the card"""
    q = cr.clean_line(d.get("question")).rstrip(" .")
    return q + "?" if q and not q.endswith("?") else q

def render(c, d):
    head, _, keep, sec = split(c["body"])
    L = cr.clean_line
    steps = [L(s) for s in (d.get("steps") or []) if L(s)]
    also = [L(x) for x in (d.get("also_asked") or []) if L(x)][:3]
    src = [L(x) for x in (d.get("sources") or []) if L(x)]
    out = [head, "- **Question:** " + question(d)] + (["- **Also asked as:** " + "; ".join(also)] if also else []) + \
          ["- **Answer:** " + L(d.get("answer")), "- **Problem:** " + L(d.get("problem"))] + \
          (["- **Symptoms:** " + L(d.get("symptoms"))] if L(d.get("symptoms")) else []) + \
          ["- **Steps:**"] + ["  %d. %s" % (i + 1, re.sub(r"^\d+[.)]\s*", "", s)) for i, s in enumerate(steps)] + \
          (["- **Verify:** " + L(d.get("verify"))] if L(d.get("verify")) else []) + \
          (["- **Why it works:** " + L(d.get("why"))] if L(d.get("why")) else []) + \
          ["- **How we know:** " + (L(d.get("how_we_know")) or cr.NOT_RECORDED), "- **Sources:** " + ("; ".join(src) or "UNFILLED")]
    return "\n".join(out + ([keep] if keep else []) + (["", sec] if sec else [])).rstrip()

def checks(c, d):
    if not d: return ["no draft"]
    bad = []
    _, content, _, _ = split(c["body"])
    new = render(c, d)
    written = "\n".join([cr.clean_line(d.get(k)) for k in ("question", "answer", "problem", "symptoms", "verify", "why", "how_we_know")]
                        + list(d.get("also_asked") or []) + list(d.get("steps") or []) + list(d.get("sources") or []))
    nb = cr.norm(new)
    lost = sorted(t for t in cr.tokens(content) if t not in nb)
    if lost: bad.append("dropped from the card: " + ", ".join(lost[:8]))
    old = cr.norm(c["body"])
    added = sorted(t for t in cr.tokens(written) if t not in old)
    if added: bad.append("not in the card: " + ", ".join(added[:8]))
    q, ans = question(d), cr.clean_line(d.get("answer"))
    if len(q) < 15: bad.append("question is not a real question")
    if len(ans) < 40 or re.search(r"(?i)\bno card\b|not covered|see the steps|refer to the card|it depends", ans): bad.append("answer avoids the question")
    if not [s for s in (d.get("steps") or []) if cr.clean_line(s)]: bad.append("no steps")
    # the search finds a card by its problem and symptoms: the new ones must keep the old words (the trial lost cards without this)
    stop = set("only there shows show with that this when from have does after into your then will what which still about been being were they them than some more most also just like over such very even into onto".split())
    words = lambda t: set(w for w in re.findall(r"[a-z0-9][a-z0-9_.-]{3,}", (t or "").lower()) if w not in stop)
    m = re.search(r"^- \*\*Problem:\*\*\s*(.+)", c["body"], re.M)
    was = words((m.group(1) if m else "") + " " + c["title"])
    now = words(" ".join(cr.clean_line(d.get(k)) for k in ("question", "answer", "problem", "symptoms")) + " " + " ".join(d.get("also_asked") or []))
    if was and len(was & now) < 0.6 * len(was): bad.append("the problem lost its search words: " + ", ".join(sorted(was - now)[:8]))
    if re.search(r"[　-鿿가-힯Ѐ-ӿ]", written): bad.append("not English (CJK or Cyrillic)")
    if re.search(r"[čćšđžČĆŠĐŽ]", written) and not re.search(r"[čćšđžČĆŠĐŽ]", c["body"]): bad.append("not English (Croatian letters)")
    if cr.compact_len("fix", new) > cr.CARD_CHARS: bad.append("over %d characters for a model" % cr.CARD_CHARS)
    return bad

# --------------------------------------------------------------------------------------------- stages
def is_method(c): return c["kind"] == "method"

def stage_draft(cfg, a, out, cards):
    path = os.path.join(out, "drafts.jsonl"); have = cr.jl_read(path)
    todo = [c for c in cards if not (c["id"] in have and have[c["id"]].get("sha") == c["sha"])]
    def one(c):
        if is_method(c):
            sysmsg, schema, keys, tok = cr.D_SYSTEM, cr.D_SCHEMA, cr.D_SCHEMA["required"], a.tokens
            user = "The card (a method recipe, id %s):\n\n%s" % (c["id"], c["body"])
        else:
            sysmsg, schema, keys, tok = W_SYSTEM, W_SCHEMA, W_SCHEMA["required"], a.tokens * 2
            user = "The card (id %s, %s):\n\n%s" % (c["id"], c["status"], c["body"])
        d = cr.ask(cfg, sysmsg, user, schema, tok, 0.2)
        if d: cr.jl_append(path, dict(id=c["id"], sha=c["sha"], **{k: d.get(k) for k in keys}))
    print("draft: %d cards" % len(todo)); cr.pmap(one, todo, a.workers, "draft")

def stage_check(a, out, cards):
    drafts = cr.jl_read(os.path.join(out, "drafts.jsonl")); path = os.path.join(out, "checked.jsonl"); have = cr.jl_read(path)
    n = 0
    for c in cards:
        d = drafts.get(c["id"])
        if not d or d.get("sha") != c["sha"] or (c["id"] in have and have[c["id"]].get("sha") == c["sha"]): continue
        cr.jl_append(path, {"id": c["id"], "sha": c["sha"], "fixed": cr.checks(c, d) if is_method(c) else checks(c, d)}); n += 1
    print("check: %d checked" % n)

def stage_review(cfg, a, out, cards):
    drafts, checked = cr.jl_read(os.path.join(out, "drafts.jsonl")), cr.jl_read(os.path.join(out, "checked.jsonl"))
    path = os.path.join(out, "reviewed.jsonl"); have = cr.jl_read(path)
    todo = [c for c in cards if c["id"] in checked and checked[c["id"]].get("sha") == c["sha"] and not checked[c["id"]]["fixed"]
            and not (c["id"] in have and have[c["id"]].get("sha") == c["sha"])]
    def one(c):
        d = drafts[c["id"]]
        if is_method(c):
            head = "\n".join(["Question: " + cr.clean_line(d["question"]), "Answer: " + cr.clean_line(d["answer"]),
                              "How we know: " + cr.clean_line(d["how_we_know"]), "Sources: " + ("; ".join(d.get("sources") or []) or "(none)")])
            r = cr.ask(cfg, cr.R_SYSTEM, "THE CARD (id %s):\n\n%s\n\nTHE HEADER:\n%s" % (c["id"], c["body"], head), cr.R_SCHEMA, 700, 0.0)
            if r: cr.jl_append(path, dict(id=c["id"], sha=c["sha"], method=True, **{k: r.get(k) for k in cr.R_SCHEMA["required"]}))
        else:
            r = cr.ask(cfg, R_SYSTEM, "OLD CARD (id %s):\n\n%s\n\nNEW CARD:\n\n%s" % (c["id"], c["body"], render(c, d)), R_SCHEMA, 900, 0.0)
            if r: cr.jl_append(path, dict(id=c["id"], sha=c["sha"], **{k: r.get(k) for k in R_SCHEMA["required"]}))
    print("review: %d cards" % len(todo)); cr.pmap(one, todo, a.workers, "review")

def verdict(c, checked, reviewed):
    k, r = checked.get(c["id"]), reviewed.get(c["id"])
    if not k or k.get("sha") != c["sha"]: return None, ["not drafted yet"]
    if k["fixed"]: return False, k["fixed"]
    if not r or r.get("sha") != c["sha"]: return None, ["not reviewed yet"]
    if r.get("method"): return cr.verdict(c, checked, reviewed)
    why = []
    if r.get("dropped"): why.append("reviewer: dropped: " + "; ".join(r["dropped"][:5]))
    if r.get("added"): why.append("reviewer: added: " + "; ".join(r["added"][:5]))
    if not r.get("same_meaning"): why.append("reviewer: the meaning changed")
    if not r.get("clearer"): why.append("reviewer: not clearer than the old card")
    if not r.get("answer_specific"): why.append("reviewer: the answer is vague")
    if (r.get("score") or 0) < 4: why.append("reviewer score %s: %s" % (r.get("score"), cr.clean_line(r.get("reason"))[:200]))
    return (not why), why

def stage_report(a, out, cards):
    drafts, checked, reviewed = (cr.jl_read(os.path.join(out, f)) for f in ("drafts.jsonl", "checked.jsonl", "reviewed.jsonl"))
    for sub in ("ok", "owner"):
        cr.shutil.rmtree(os.path.join(out, sub), ignore_errors=True); os.makedirs(os.path.join(out, sub))
    ok, owner, waiting, count, doubts, reasons = [], [], 0, {}, [], []
    for c in cards:
        good, why = verdict(c, checked, reviewed)
        d = drafts.get(c["id"])
        if d and d.get("sha") == c["sha"] and d.get("doubts"): doubts.append((c["id"], d["doubts"]))
        if good is None: waiting += 1; continue
        text = cr.block(c, d) if is_method(c) else render(c, d)
        if good:
            ok.append(c["id"]); open(os.path.join(out, "ok", c["id"] + ".md"), "w", encoding="utf-8").write(text + "\n")
        else:
            owner.append(c["id"]); reasons.append((c["id"], why))
            for w in why: k = re.sub(r":.*", "", w.replace("reviewer: ", "reviewer ", 1)); count[k] = count.get(k, 0) + 1
            open(os.path.join(out, "owner", c["id"] + ".md"), "w", encoding="utf-8").write(
                "<!-- why it is here: " + " | ".join(why).replace("--", "- -") + " -->\n" + text + "\n")
    L = ["# Card rewrite report", "", "Cards: %d. Passed (ok/): %d. For the owner (owner/): %d. Not done yet (run all again): %d." % (len(cards), len(ok), len(owner), waiting), "",
         "Accept ok/: python3 tools/card_rewrite.py accept. An owner/ card starts with its reasons; fix it and accept it with --ids <id>.", "",
         "## Why cards went to the owner"] + ["- %s: %d" % kv for kv in sorted(count.items(), key=lambda kv: -kv[1])] + \
        ["", "## Each owner card"] + ["- %s: %s" % (i, " | ".join(cr.clean_line(w)[:300] for w in ws)) for i, ws in reasons] + \
        ["", "## Doubts the model found in the cards (%d cards; nothing was changed for them)" % len(doubts)] + \
        ["- %s: %s" % (i, " / ".join(cr.clean_line(x) for x in ds)) for i, ds in doubts]
    open(os.path.join(out, "report.md"), "w", encoding="utf-8").write("\n".join(L) + "\n")
    print("\n".join(L[:3]) + "\nreport: " + os.path.join(out, "report.md"))

def main():
    ap = argparse.ArgumentParser(description="Rewrite every Meridian card into question, answer, steps, how we know and sources")
    ap.add_argument("stage", choices=["plan", "draft", "check", "review", "report", "all", "accept", "stats"])
    ap.add_argument("--out", default="~/meridian-train/rewrite")
    ap.add_argument("--only", default="", help="comma list of card ids, or a prefix ending in * (e.g. a*)")
    ap.add_argument("--limit", type=int, default=0, help="only the first N cards (a trial)")
    ap.add_argument("--ids", default="", help="accept: these ids (from ok/ or owner/) instead of every ok/ card")
    ap.add_argument("--workers", type=int, default=6)
    ap.add_argument("--tokens", type=int, default=1200, help="max tokens for a header; a whole card gets twice that")
    ap.add_argument("--base-url", default=os.environ.get("MINICPM_BASE_URL", "https://api.modelbest.cn/v1"))
    ap.add_argument("--model", default=os.environ.get("MINICPM_MODEL", "MiniCPM5-15B-A2.5B"))
    ap.add_argument("--key-file", default=os.environ.get("MINICPM_KEY_FILE", "~/.minicpm_key"))
    a = ap.parse_args()
    out = os.path.expanduser(a.out); os.makedirs(out, exist_ok=True)
    cards = cr.load_cards()
    if a.only:
        want = [x.strip() for x in a.only.split(",") if x.strip()]
        cards = [c for c in cards if any(c["id"] == w or (w.endswith("*") and c["id"].startswith(w[:-1])) for w in want)]
    if a.limit: cards = cards[:a.limit]
    cfg = cr.Cfg(a); t0 = time.time()
    if a.stage in ("draft", "review", "all") and not cfg.key and "modelbest" in cfg.base: sys.exit("no API key in " + a.key_file)
    if a.stage == "plan":
        fix = sum(1 for c in cards if not is_method(c))
        print("Cards: %d (%d rewritten whole, %d method recipes get the header). Calls: up to %d." % (len(cards), fix, len(cards) - fix, 2 * len(cards)))
        print("Nothing in the repository changes until: python3 tools/card_rewrite.py accept"); return
    if a.stage == "stats": return cr.stage_stats(out)
    if a.stage == "accept": return cr.stage_accept(a, out, cards)
    if a.stage in ("draft", "all"): stage_draft(cfg, a, out, cards)
    if a.stage in ("check", "all"): stage_check(a, out, cards)
    if a.stage in ("review", "all"): stage_review(cfg, a, out, cards)
    if a.stage in ("report", "all"): stage_report(a, out, cards)
    print("done in %.1f min · calls %d · tokens in %d out %d · errors %d" % ((time.time() - t0) / 60, cr.STATS["calls"], cr.STATS["in"], cr.STATS["out"], cr.STATS["errors"]))

if __name__ == "__main__":
    main()
