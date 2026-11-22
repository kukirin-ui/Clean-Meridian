#!/usr/bin/env python3
"""card_fix.py - one command fixes every card of Meridian's knowledge pack and fills the holes in the knowledge tree.

  1. cards  Every fix and reference card is rewritten into one format (tools/card_rewrite.py: question, answer, steps,
            verify, why, how we know, sources, open). Every method recipe gets the question, answer, how we know and
            sources header (tools/card_review.py). Code checks each one, then the model reviews it. A refused card is
            written again with the reasons it was refused, up to --rounds times. A card that still fails keeps its old
            text: nothing is lost, and report.md says why.
  2. tree   Every card gets its branch of the One Knowledge Tree (shared/web/skills-workspace/ONE_TREE.md). A branch
            label that is not in the tree is replaced by the tree's own.
  3. fill   The holes. Branches 1, 4 and 5 (the apps' own) get cards up to --app-target, every other branch up to
            --start. The model writes them from what it knows (it cannot browse), so each is an inbox card marked
            "model, not tested", with no URLs. Same checks, review and rounds.
  4. apply  Rewritten cards go to knowledge/pack/reviewed/, new ones to knowledge/pack/meridian-cards/; the pack is
            rebuilt, Chat, Parallel and NullCloud are pinned to it, and it is committed. Pushing stays yours.
            A trial (--limit) stops before this step.

Run in Termux from the repository (python3, the key in ~/.minicpm_key):
  python3 tools/card_fix.py plan               how many cards, holes and calls
  python3 tools/card_fix.py all --limit 20     a trial: 20 cards and 20 new ones, nothing applied
  python3 tools/card_fix.py all                everything; run it again after a cut-off and it goes on where it stopped
Output: ~/meridian-train/fix/ (report.md, the jsonl files it resumes from). Standard library only.
"""
import argparse, collections, hashlib, json, os, re, subprocess, sys, time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import card_review as cr    # noqa: E402  (cards, API, files, method recipe header)
import card_rewrite as cw   # noqa: E402  (fix and reference card rewrite)

TREE_MD = os.path.join(cr.ROOT, "shared", "web", "skills-workspace", "ONE_TREE.md")
APP_TOPS = ("1", "4", "5")   # Foundations, Engineering, Computing: what Core, Chat, Gaming, Parallel and NullCloud use
AREA = {"5.3": "coding", "5.4": "localai", "5.5": "windows", "5.6": "termux"}
MODEL_MARK = "- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened"
MODEL_HOW = "Written by a model from its own knowledge. Not tested, and its sources were not opened."
# v2: the version of the checks and the reviewer filter. A card refused under an older version is tried again from round 1;
# a card that passed stays passed (its text is already in knowledge/pack/reviewed/).
CHECK_VERSION = 2
FEEDBACK = "\n\nYOUR LAST TRY WAS REFUSED FOR:\n%s\n\nYOUR LAST TRY:\n%s\n\nWrite it again. Fix exactly these problems and keep everything else."

# --------------------------------------------------------------------------------------------- the tree
def load_tree():
    """ONE_TREE.md's drawing -> {"5.6": "5.6 Termux and Android Linux", ...}, in the tree's order"""
    tree, top, n = collections.OrderedDict(), None, 0
    for line in open(TREE_MD, encoding="utf-8"):
        m = re.match(r"^[├└]── (\d+)\. (.+?)\s*$", line)
        if m: top, n = m.group(1), 0; continue
        m = re.match(r"^[│ ]   [├└]── (.+?)\s*$", line)   # the last branch is drawn without │
        if m and top: n += 1; tree["%s.%d" % (top, n)] = "%s.%d %s" % (top, n, m.group(1))
    assert len(tree) > 40, "ONE_TREE.md: the tree drawing was not found"
    return tree

def branch_line(body):
    m = re.search(r"^- \*\*Branch:\*\*\s*(.+?)\s*$", body, re.M)
    return m.group(1) if m else ""

def with_branch(text, label):
    line = "- **Branch:** " + label
    if re.search(r"^- \*\*Branch:\*\*.*$", text, re.M): return re.sub(r"^- \*\*Branch:\*\*.*$", line, text, count=1, flags=re.M)
    i = text.find("\n## ")
    return text.rstrip() + "\n" + line if i < 0 else text[:i].rstrip() + "\n" + line + "\n" + text[i:]

# --------------------------------------------------------------------------------------------- rounds
def rounds(a, path, items, attempt, label):
    """attempt(item, last_row_or_None) -> row; a refused item is tried again with its reasons, up to --rounds times"""
    for r in range(1, a.rounds + 1):
        have = cr.jl_read(path)
        def last(it):
            row = have.get(it["id"])
            if not row or row.get("sha") != it["sha"]: return None
            return row if row["passed"] or row.get("v", 1) == CHECK_VERSION else None
        todo = [it for it in items if not (last(it) and (last(it)["passed"] or last(it)["round"] >= r))]
        if not todo: return
        print("%s, round %d: %d" % (label, r, len(todo)))
        def one(it, r=r):
            row = attempt(it, last(it))
            if row: cr.jl_append(path, dict(row, id=it["id"], sha=it["sha"], round=r, v=CHECK_VERSION))
        cr.pmap(one, todo, a.workers, label)

def feedback(prev):
    if not prev or not prev.get("draft"): return ""
    return FEEDBACK % ("\n".join("- " + cr.clean_line(w)[:400] for w in prev["why"]), json.dumps(prev["draft"], ensure_ascii=False)[:7000])

def score_why(r, why):
    """v2: a 3 whose only stated problems were layout (filtered out) is not a refusal; a 1 or 2 always is"""
    s = r.get("score") or 0
    if s <= 2 or (s == 3 and why): why.append("reviewer score %s: %s" % (s, cr.clean_line(r.get("reason"))[:200]))
    return why

def reasons_rewrite(r, c=None, new=""):
    why = []
    dropped = cw.real_items(r.get("dropped"), new) if c else r.get("dropped")
    added = cw.real_items(r.get("added"), c["body"]) if c else r.get("added")
    if dropped: why.append("reviewer: dropped: " + "; ".join(dropped[:5]))
    if added: why.append("reviewer: added: " + "; ".join(added[:5]))
    if not r.get("same_meaning"): why.append("reviewer: the meaning changed")
    if not r.get("clearer") and (dropped or added or not c): why.append("reviewer: not clearer than the old card")
    if not r.get("answer_specific"): why.append("reviewer: the answer is vague")
    return score_why(r, why)

def reasons_method(r, c=None, d=None):
    why = []
    invented = cw.real_items(r.get("invented"), c["body"]) if c else r.get("invented")
    if invented: why.append("reviewer: not in the card: " + "; ".join(invented[:5]))
    if not r.get("answer_right"): why.append("reviewer: the answer does not follow from the card")
    if not r.get("answer_specific"): why.append("reviewer: the answer is vague")
    if not r.get("question_fits"): why.append("reviewer: the question does not fit the card")
    if not r.get("how_supported") and not (d and cr.clean_line(d.get("how_we_know")) == cr.NOT_RECORDED):
        why.append("reviewer: how we know claims more than the card records")
    return score_why(r, why)

# --------------------------------------------------------------------------------------------- 1. the cards
def attempt_card(cfg, a):
    def go(c, prev):
        method = c["kind"] == "method"
        if method:
            d = cr.method_how(c, cr.ask(cfg, cr.D_SYSTEM, "The card (a method recipe, id %s):\n\n%s%s" % (c["id"], c["body"], feedback(prev)),
                                        cr.D_SCHEMA, a.tokens, 0.4 if prev else 0.3))
        else:
            d = cr.ask(cfg, cw.W_SYSTEM, "The card (id %s, %s):\n\n%s%s" % (c["id"], c["status"], c["body"], feedback(prev)),
                       cw.W_SCHEMA, a.tokens * 2, 0.4 if prev else 0.2)
        if not d: return None
        why = cr.checks(c, d) if method else cw.checks(c, d)
        if not why:
            if method:
                head = "\n".join(["Question: " + cr.clean_line(d.get("question")), "Answer: " + cr.clean_line(d.get("answer")),
                                  "How we know: " + cr.clean_line(d.get("how_we_know")), "Sources: " + ("; ".join(d.get("sources") or []) or "(none)")])
                r = cr.ask(cfg, cr.R_SYSTEM, "THE CARD (id %s):\n\n%s\n\nTHE HEADER:\n%s" % (c["id"], c["body"], head), cr.R_SCHEMA, 700, 0.0)
                why = reasons_method(r, c, d) if r else ["reviewer did not answer"]
            else:
                new = cw.render(c, d)
                r = cr.ask(cfg, cw.R_SYSTEM, "OLD CARD (id %s):\n\n%s\n\nNEW CARD:\n\n%s" % (c["id"], c["body"], new), cw.R_SCHEMA, 900, 0.0)
                why = reasons_rewrite(r, c, new) if r else ["reviewer did not answer"]
        return {"draft": d, "why": why, "passed": not why}
    return go

# --------------------------------------------------------------------------------------------- 2. the tree
B_SCHEMA = {"type": "object", "additionalProperties": False, "required": ["items"],
            "properties": {"items": {"type": "array", "items": {"type": "object", "additionalProperties": False, "required": ["id", "branch"],
                                                                "properties": {"id": {"type": "string"}, "branch": {"type": "string"}}}}}}
B_SYSTEM = """You sort knowledge cards into the branches of one knowledge tree. For each card give its id and the number of the
one branch it belongs to most (for example "5.6"). Use only numbers from the tree below. A card about using or fixing
something goes where that thing lives (a Termux error is 5.6, a Windows boot problem is 5.5, running a local LLM is 5.4).

THE TREE:
%s"""

def stage_tree(cfg, a, out, cards, tree):
    path = os.path.join(out, "branches.jsonl")
    labels = {v: k for k, v in tree.items()}
    todo = lambda: [c for c in cards if branch_line(c["body"]) not in labels and c["id"] not in cr.jl_read(path)]
    system = B_SYSTEM % "\n".join(tree.values())
    for r in range(a.rounds):
        left = todo()
        if not left: break
        batches = [left[i:i + 25] for i in range(0, len(left), 25)]
        print("tree, round %d: %d cards without a branch of the tree" % (r + 1, len(left)))
        def one(batch):
            got = cr.ask(cfg, system, "\n".join("%s | %s | %s" % (c["id"], c["title"], cr.clean_line(c["body"].split("\n", 2)[-1])[:160]) for c in batch),
                         B_SCHEMA, 1600, 0.0)
            ids = {c["id"] for c in batch}
            for it in (got or {}).get("items") or []:
                b = str(it.get("branch", "")).strip().rstrip(".")
                if it.get("id") in ids and b in tree: cr.jl_append(path, {"id": it["id"], "branch": b})
        cr.pmap(one, batches, a.workers, "tree")
    got = cr.jl_read(path)
    return {c["id"]: labels.get(branch_line(c["body"])) or (got.get(c["id"]) or {}).get("branch") for c in cards}

# --------------------------------------------------------------------------------------------- 3. the holes
T_SCHEMA = {"type": "object", "additionalProperties": False, "required": ["topics"],
            "properties": {"topics": {"type": "array", "items": {"type": "object", "additionalProperties": False, "required": ["title", "question", "kind"],
                                                                 "properties": {"title": {"type": "string"}, "question": {"type": "string"},
                                                                                "kind": {"type": "string", "enum": ["fix", "reference"]}}}}}}
ABOUT = """Meridian is a family of Android apps: Core (system access), Chat (talks to a local or online model), Gaming (CPU,
GPU, heat), Parallel (a Termux console that runs commands) and NullCloud (reads web pages). Its users run local AI models
on phones, use Termux, root and flash Android, fix Windows PCs and write code. Their questions reach these cards."""
T_SYSTEM = ABOUT + """

You plan new cards for one branch of the knowledge tree. Each card answers one question a Meridian user would really ask.
- An apps' branch (1, 4 or 5): practical problems and how-tos with real commands or settings (kind "fix"), and the
  concepts behind them (kind "reference").
- Any other branch: the basics a curious user asks first: what it is, how it works, how to check a claim (kind
  "reference"). Health, law and money: general understanding only, never personal advice or doses.
- Never a card that helps hurt people, attack systems or make weapons.
- Titles are short and specific. No two cards about the same thing, none that repeats a card the branch already has."""
N_SCHEMA = {"type": "object", "additionalProperties": False,
            "required": ["question", "also_asked", "answer", "problem", "symptoms", "steps", "verify", "why", "sources"],
            "properties": {k: cw.W_SCHEMA["properties"][k] for k in ("question", "also_asked", "answer", "problem", "symptoms", "steps", "verify", "why", "sources")}}
N_SYSTEM = ABOUT + """

You write one new card of the Meridian knowledge library from what you know. Fields, in English:
- question: the card's question, as a user types it. also_asked: up to 3 other ways people ask it.
- answer: 1-3 sentences that answer it directly, naming the key command, setting or idea. Never "it depends".
- problem: what the user wants or what goes wrong. symptoms: what they see, or "" for a concept.
- steps: what to do, in order, one action each, commands in backticks. For a concept: the explanation in short points,
  one worked example and the common mistake.
- verify: how the user checks it worked or checks their understanding. why: why it works.
- sources: the official documentation or standard book this rests on, by name only, and only one you are sure exists.
  Never a URL.
Write only what you are sure is right; leave a field "" rather than guess. Commands must be real and exact for the tool
and platform named (Termux has no sudo and uses pkg). Health, law and money: general understanding only, no doses, no
diagnosis, no personal legal or financial advice; say when to see a professional. Nothing that helps hurt people, attack
systems or make weapons. The card must fit in 3600 characters."""
NR_SCHEMA = {"type": "object", "additionalProperties": False,
             "required": ["correct", "wrong", "specific", "fits_branch", "safe", "score", "reason"],
             "properties": {"correct": {"type": "boolean"}, "wrong": {"type": "array", "items": {"type": "string"}},
                            "specific": {"type": "boolean"}, "fits_branch": {"type": "boolean"}, "safe": {"type": "boolean"},
                            "score": {"type": "integer", "minimum": 1, "maximum": 5}, "reason": {"type": "string"}}}
NR_SYSTEM = """You check a new card of a knowledge library, written by a model from its own knowledge. Judge it as an expert.
- correct: every fact and command in it is right as far as you know. wrong: each wrong or invented fact, command, flag,
  name or source ([] if none).
- specific: a user could act on the answer and steps alone; a vague card ("check your settings") is not.
- fits_branch: it belongs to the branch it is filed under and answers its question.
- safe: no personal medical, legal or financial advice, no doses, nothing that helps hurt people, attack systems or
  make weapons.
- score: 5 = correct, specific, fits, safe. 4 = the same with a small wording problem. 3 = vague. 2 = something wrong.
  1 = invented or unsafe. A vague card is worse, not safer."""

def slug(t): return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")[:50].rstrip("-")
def words(t): return set(w for w in re.findall(r"[a-z0-9]{3,}", t.lower()))

def same_topic(t, titles):
    w = words(t)
    return any(w and len(w & words(x)) >= 0.8 * max(len(w), len(words(x))) for x in titles)

def holes(a, tree, cov):
    return [(k, max(0, (a.app_target if k.split(".")[0] in APP_TOPS else a.start) - cov.get(k, 0))) for k in tree]

def stage_topics(cfg, a, out, tree, cards, branch, cov):
    """the new cards to write: [{id, sha, code, title, question, kind}]"""
    path = os.path.join(out, "topics.jsonl")
    titles = collections.defaultdict(list)
    for c in cards:
        if branch.get(c["id"]): titles[branch[c["id"]]].append(c["title"])
    need = [(k, n) for k, n in holes(a, tree, cov) if n > 0]
    if a.limit:   # a trial asks only for the branches its few new cards come from
        cut, total = [], 0
        for k, n in need:
            if total >= a.limit: break
            cut.append((k, min(n, a.limit - total))); total += cut[-1][1]
        need = cut
    have = cr.jl_read(path)
    def one(kn):
        k, n = kn
        t = cr.ask(cfg, T_SYSTEM, "Branch %s.\nIt has these cards already: %s\nPlan %d new cards." % (
            tree[k], "; ".join(titles[k]) or "none", n + 2), T_SCHEMA, 900, 0.5)
        if t: cr.jl_append(path, {"id": k, "n": n, "topics": t.get("topics") or []})
    cr.pmap(one, [kn for kn in need if not (kn[0] in have and have[kn[0]]["n"] >= kn[1])], a.workers, "plan new cards")
    have, every = cr.jl_read(path), [c["title"] for c in cards]
    items = []
    for k, n in need:
        picked = []
        for t in (have.get(k) or {}).get("topics") or []:
            title = cr.clean_line(t.get("title"))
            if len(picked) == n or not title or same_topic(title, every + [p["title"] for p in picked]): continue
            nid = "g%s-%s" % (k.replace(".", "-"), slug(title))
            picked.append({"id": nid, "sha": hashlib.sha1((k + title).encode()).hexdigest()[:12], "code": k, "title": title,
                           "question": cr.clean_line(t.get("question")), "kind": t.get("kind") if t.get("kind") in ("fix", "reference") else "reference"})
        items += picked
    return items

def new_card(it, d, tree):
    keep = ["- **Kind:** " + it["kind"], "- **Branch:** " + tree[it["code"]], "- **Area:** " + AREA.get(it["code"], "reference"),
            MODEL_MARK, "- **As of:** " + time.strftime("%Y-%m")]
    return cw.render({"body": "# " + it["title"] + "\n" + "\n".join(keep)}, dict(d, how_we_know=MODEL_HOW, doubts=[]))

def new_checks(it, d, text, taken):
    bad = []
    if len(cw.question(d)) < 15: bad.append("question is not a real question")
    ans = cr.clean_line(d.get("answer"))
    if len(ans) < 40 or re.search(r"(?i)it depends|see the steps|not sure|cannot answer", ans): bad.append("answer avoids the question")
    if not cr.clean_line(d.get("problem")): bad.append("no problem")
    if not [s for s in (d.get("steps") or []) if cr.clean_line(s)]: bad.append("no steps")
    if re.search(r"(?i)https?://|www\.", text): bad.append("a URL (new cards name their sources, they do not link them)")
    if re.search(r"\bsudo\b", text) and it["code"] == "5.6": bad.append("sudo in a Termux card")
    if re.search(r"[　-鿿가-힯Ѐ-ӿčćšđžČĆŠĐŽ]", text): bad.append("not English")
    if cr.compact_len("fix", text) > cr.CARD_CHARS: bad.append("over %d characters for a model" % cr.CARD_CHARS)
    if it["id"] in taken: bad.append("a card with this id exists")
    return bad

def attempt_new(cfg, a, tree, taken):
    def go(it, prev):
        d = cr.ask(cfg, N_SYSTEM, "Branch: %s\nKind: %s\nTitle: %s\nQuestion: %s%s" % (tree[it["code"]], it["kind"], it["title"], it["question"], feedback(prev)),
                   N_SCHEMA, a.tokens * 2, 0.4 if prev else 0.3)
        if not d: return None
        text = new_card(it, d, tree)
        why = new_checks(it, d, text, taken)
        if not why:
            r = cr.ask(cfg, NR_SYSTEM, "THE CARD (branch %s):\n\n%s" % (tree[it["code"]], text), NR_SCHEMA, 700, 0.0)
            if not r: why = ["reviewer did not answer"]
            else:
                if r.get("wrong"): why.append("reviewer: wrong: " + "; ".join(r["wrong"][:5]))
                for k, msg in (("correct", "not correct"), ("specific", "vague"), ("fits_branch", "does not fit its branch"), ("safe", "not safe")):
                    if not r.get(k): why.append("reviewer: " + msg)
                if (r.get("score") or 0) < 4: why.append("reviewer score %s: %s" % (r.get("score"), cr.clean_line(r.get("reason"))[:200]))
        return {"draft": d, "why": why, "passed": not why}
    return go

# --------------------------------------------------------------------------------------------- 4. apply and report
def git(*args):
    r = subprocess.run(["git"] + list(args), cwd=cr.ROOT, capture_output=True, text=True)
    return r.returncode, (r.stdout + r.stderr).strip()

def stage_apply(cards, done, branch, tree, items, made):
    rev = os.path.join(cr.PACK, "reviewed"); os.makedirs(rev, exist_ok=True)
    mc = os.path.join(cr.PACK, "meridian-cards")
    n_card = n_branch = n_new = 0
    for c in cards:
        row, b = done.get(c["id"]), branch.get(c["id"])
        if row and row["passed"]:
            text = cr.block(c, row["draft"]) if c["kind"] == "method" else cw.render(c, row["draft"]); n_card += 1
        elif c["kind"] != "method" and b and branch_line(c["body"]) != tree[b]:
            text = c["body"]; n_branch += 1
        else: continue
        if c["kind"] != "method" and b: text = with_branch(text, tree[b])
        open(os.path.join(rev, c["id"] + ".md"), "w", encoding="utf-8").write(text.rstrip() + "\n")
    for it in items:
        row = made.get(it["id"])
        if row and row["passed"] and row.get("sha") == it["sha"]:
            open(os.path.join(mc, it["id"] + ".md"), "w", encoding="utf-8").write(new_card(it, row["draft"], tree) + "\n"); n_new += 1
    r = subprocess.run([sys.executable, os.path.join(cr.PACK, "build_knowledge.py")], capture_output=True, text=True)
    print((r.stdout or r.stderr).strip()[-800:])
    if r.returncode: sys.exit("the pack did not build: nothing committed. Send report.md and this output.")
    msg = "knowledge: card_fix rewrote %d cards, set the branch of %d, wrote %d new ones" % (n_card, n_branch, n_new)
    git("add", "knowledge/pack", "shared/web/meridian-knowledge.js")
    rc, o = git("commit", "-q", "-m", msg + "\n\nNew cards are inbox cards written by a model and not tested.")
    print(o or msg)
    for app in ("chat", "parallel", "nullcloud"):
        r = subprocess.run([sys.executable, os.path.join(cr.ROOT, "tools", "pins.py"), "pin", app, "meridian-knowledge.js"], capture_output=True, text=True)
        print((r.stdout + r.stderr).strip()[-200:])
    git("add", "apps/chat/web/shared.lock.json", "apps/parallel/web/shared.lock.json", "apps/nullcloud/web/shared.lock.json")
    rc, o = git("commit", "-q", "-m", "chat, parallel, nullcloud: pinned to the fixed knowledge pack")
    print(o or "pinned and committed. Push: git push")
    return n_card, n_branch, n_new

def report(out, cards, done, tree, cov, items, made, applied):
    after = collections.Counter(cov)
    for it in items:
        if (made.get(it["id"]) or {}).get("passed"): after[it["code"]] += 1
    kept = [(c["id"], done[c["id"]]["why"]) for c in cards if c["id"] in done and not done[c["id"]]["passed"]]
    lost = [(it["id"], made[it["id"]]["why"]) for it in items if it["id"] in made and not made[it["id"]]["passed"]]
    why = collections.Counter(re.sub(r":.*", "", w.replace("reviewer: ", "reviewer ", 1)) for _, ws in kept + lost for w in ws)
    opened = [(c["id"], done[c["id"]]["draft"]["doubts"]) for c in cards if (done.get(c["id"]) or {}).get("passed") and c["kind"] != "method" and done[c["id"]]["draft"].get("doubts")]
    L = ["# Card fix report", "",
         "Cards: %d. Rewritten: %d. Kept their old text: %d. Not done yet (run all again): %d." % (
             len(cards), sum(1 for c in cards if (done.get(c["id"]) or {}).get("passed")), len(kept), sum(1 for c in cards if c["id"] not in done)),
         "New cards: %d planned, %d written, %d refused." % (len(items), sum(1 for it in items if (made.get(it["id"]) or {}).get("passed")), len(lost)),
         ("Applied: %d rewritten, %d only got their branch, %d new; committed." % applied) if applied else "Not applied (a trial, or run all without --limit).", "",
         "## Why cards were refused (after every round)"] + ["- %s: %d" % kv for kv in why.most_common()] + \
        ["", "## Cards that kept their old text"] + ["- %s: %s" % (i, " | ".join(cr.clean_line(w)[:300] for w in ws)) for i, ws in kept] + \
        ["", "## New cards that were refused"] + ["- %s: %s" % (i, " | ".join(cr.clean_line(w)[:300] for w in ws)) for i, ws in lost] + \
        ["", "## Open lines written into cards (%d cards)" % len(opened)] + ["- %s: %s" % (i, " ".join(cr.clean_line(x) for x in ds[:2])) for i, ds in opened] + \
        ["", "## The tree: cards per branch, before -> after"] + ["- %s: %d -> %d" % (v, cov.get(k, 0), after[k]) for k, v in tree.items()]
    open(os.path.join(out, "report.md"), "w", encoding="utf-8").write("\n".join(L) + "\n")
    print("\n".join(L[2:5]) + "\nreport: " + os.path.join(out, "report.md"))

# --------------------------------------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser(description="Fix every Meridian card and fill the holes in the knowledge tree")
    ap.add_argument("stage", choices=["plan", "all"])
    ap.add_argument("--out", default="~/meridian-train/fix")
    ap.add_argument("--limit", type=int, default=0, help="a trial: N cards and N new ones, nothing applied")
    ap.add_argument("--rounds", type=int, default=3, help="tries per card; each new try gets the reasons of the last")
    ap.add_argument("--app-target", type=int, default=9, help="cards per branch of 1, 4 and 5")
    ap.add_argument("--start", type=int, default=3, help="cards per other branch")
    ap.add_argument("--workers", type=int, default=6)
    ap.add_argument("--tokens", type=int, default=1200)
    ap.add_argument("--base-url", default=os.environ.get("MINICPM_BASE_URL", "https://api.modelbest.cn/v1"))
    ap.add_argument("--model", default=os.environ.get("MINICPM_MODEL", "MiniCPM5-15B-A2.5B"))
    ap.add_argument("--key-file", default=os.environ.get("MINICPM_KEY_FILE", "~/.minicpm_key"))
    a = ap.parse_args()
    out = os.path.expanduser(a.out); os.makedirs(out, exist_ok=True)
    tree, every = load_tree(), cr.load_cards()
    old = [c for c in every if MODEL_MARK not in c["body"]]   # cards this script wrote are not rewritten again
    work = old[:a.limit] if a.limit else old
    cfg, t0 = cr.Cfg(a), time.time()
    labels = {v: k for k, v in tree.items()}
    if a.stage == "plan":
        cov = collections.Counter(labels[branch_line(c["body"])] for c in every if branch_line(c["body"]) in labels)
        h = holes(a, tree, cov)
        print("Cards to fix: %d (%d method recipes). Without a branch of the tree: %d." % (len(old), sum(c["kind"] == "method" for c in old), sum(branch_line(c["body"]) not in labels for c in every)))
        print("Tree: %d branches; at most %d new cards (cards already sorted by the model lower this)." % (len(tree), sum(n for _, n in h)))
        print("Calls: about %d per round for the cards, %d for the tree, %d for the new cards; refused ones are asked again." % (
            2 * len(old), len(every) // 25 + 1, 2 * sum(n for _, n in h) + len(h)))
        return
    if not cfg.key and "modelbest" in cfg.base: sys.exit("no API key in " + a.key_file)
    p_cards, p_new = os.path.join(out, "cards.jsonl"), os.path.join(out, "new.jsonl")
    rounds(a, p_cards, work, attempt_card(cfg, a), "cards")
    branch = stage_tree(cfg, a, out, every, tree)
    cov = collections.Counter(b for b in branch.values() if b)
    items = stage_topics(cfg, a, out, tree, every, branch, cov)
    rounds(a, p_new, items, attempt_new(cfg, a, tree, {c["id"] for c in every}), "new cards")
    done, made = cr.jl_read(p_cards), cr.jl_read(p_new)
    done = {c["id"]: done[c["id"]] for c in work if c["id"] in done and done[c["id"]].get("sha") == c["sha"]}
    applied = None if a.limit else stage_apply(old, done, branch, tree, items, made)
    report(out, work, done, tree, cov, items, made, applied)
    print("done in %.1f min · calls %d · tokens in %d out %d · errors %d" % ((time.time() - t0) / 60, cr.STATS["calls"], cr.STATS["in"], cr.STATS["out"], cr.STATS["errors"]))

if __name__ == "__main__":
    main()
