#!/usr/bin/env python3
"""card_review.py - every card of Meridian's knowledge pack gets a question, an answer, how we know it and its sources.

An online model (OpenAI-compatible API; MiniCPM by default) writes them; code checks them; the same model then reviews
each one against the whole card; only the owner accepts. The card's own text is never changed: the new block goes on top
of it, so no step, command or measured number can be lost or rewritten.

  # A1. LineageOS major upgrade on an A/B phone with a dead USB port
  - **Question:** How do I upgrade LineageOS 18.1 to 22.2 on my Pixel 2 when the USB port is dead?
  - **Also asked as:** ...; ...
  - **Answer:** Over wireless adb: push the zip to /data/ota_package/ and flash it with update_engine_client ...
  - **How we know:** Fixed by ... on ...; the card records ... (or: Not recorded in the card.)
  - **Sources:** https://... (or UNFILLED)
  <the card, exactly as it was>

Method recipes (apex) get the same four parts as "## Question", "## Answer", "## How we know", "## Sources" at the end.

Stages (each resumes where it stopped; a card whose text changed is done again):
  plan      cards, calls and tokens. No API calls.
  draft     the model writes the block for each card (JSON).
  check     fixed checks in code: nothing in the block that the card does not say (commands, flags, paths, versions,
            numbers, URLs), every source in the card kept, English, the size a model gets (3600 characters), a real
            question and a real answer.
  review    the model as reviewer, with the whole card: is the answer right, complete and specific? Invented anything?
            A vague or empty answer scores low; it is not "safe".
  report    ok/<id>.md (passed both), owner/<id>.md (for the owner to decide, with the reasons), doubts the model found
            in the cards themselves, report.md.
  all       draft, check, review, report.
  accept    copies ok/*.md (or --ids a,b,c) into knowledge/pack/reviewed/ and rebuilds the pack. Nothing is committed:
            git diff shows every change, and deleting a file in reviewed/ brings the original card back.
  stats     counts so far.

Run in Termux, from the repository (python3, the key in ~/.minicpm_key or MINICPM_KEY_FILE):
  python3 tools/card_review.py plan
  python3 tools/card_review.py all --limit 20          (a small trial first: 20 cards)
  python3 tools/card_review.py all --workers 6
  python3 tools/card_review.py accept                  (after reading report.md)
Output: ~/meridian-train/cards/. Standard library only.
"""
import argparse, concurrent.futures as cf, contextlib, hashlib, io, json, os, re, shutil, subprocess, sys, threading, time, random, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PACK = os.path.join(ROOT, "knowledge", "pack")
LOCK = threading.Lock()
STATS = {"calls": 0, "in": 0, "out": 0, "errors": 0}
CARD_CHARS = 3600   # the room one card gets in a model's prompt (knowledge-engine.js CARD_CHARS)
NOT_RECORDED = "Not recorded in the card."

# --------------------------------------------------------------------------------------------- the cards
def load_cards():
    """every card of the pack in its original text (reviewed/ is left out, so a card is always judged against its source)"""
    sys.path.insert(0, PACK)
    import build_knowledge as bk
    bk.REVIEWED = os.path.join(PACK, "__none__")
    with contextlib.redirect_stdout(io.StringIO()):
        bk.main(True)
    return [dict(id=c["id"], kind=c["kind"], status=c["status"], title=c["title"], body=c["body"],
                 sha=hashlib.sha1(c["body"].encode()).hexdigest()[:12]) for c in bk.cards]

def compact_len(kind, body):
    """about what knowledge-engine.js compact() sends a model: fix cards without Sources, Fixed by and Used"""
    if kind != "fix":
        return 0
    out, skip = [], False
    for l in body.split("\n"):
        if re.match(r"^- \*\*(Sources|Fixed by|Used):", l): skip = True
        elif l.startswith("- **"): skip = False
        if not skip: out.append(l)
    return len("\n".join(out))

# --------------------------------------------------------------------------------------------- API (OpenAI compatible)
class Cfg:
    def __init__(self, a):
        self.base = a.base_url.rstrip("/"); self.model = a.model
        kf = os.path.expanduser(a.key_file)
        self.key = open(kf).read().strip() if os.path.exists(kf) else ""

def ask(cfg, system, user, schema, max_tokens, temperature, retries=3):
    body = {"model": cfg.model, "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}],
            "max_tokens": max_tokens, "temperature": temperature, "chat_template_kwargs": {"enable_thinking": False},
            "response_format": {"type": "json_schema", "json_schema": {"name": "out", "strict": True, "schema": schema}}}
    h = {"Content-Type": "application/json"}
    if cfg.key: h["Authorization"] = "Bearer " + cfg.key
    for attempt in range(retries + 1):
        try:
            req = urllib.request.Request(cfg.base + "/chat/completions", data=json.dumps(body).encode(), headers=h)
            with urllib.request.urlopen(req, timeout=300) as r:
                d = json.loads(r.read().decode(errors="replace"))
            u = d.get("usage") or {}
            with LOCK:
                STATS["calls"] += 1; STATS["in"] += u.get("prompt_tokens", 0) or 0; STATS["out"] += u.get("completion_tokens", 0) or 0
            return parse_json(d["choices"][0]["message"].get("content") or "")
        except Exception as e:
            with LOCK: STATS["errors"] += 1
            if attempt == retries:
                print("  API: %s: %s" % (type(e).__name__, str(e)[:160]), flush=True)
                return None
            time.sleep(4 * (attempt + 1) + random.random() * 3)

def unescape_fix(x):
    """v2: a model that writes `.\\filename` or `\\b` unescaped in JSON gets a form feed or a backspace back: put the backslash back"""
    if isinstance(x, str): return x.replace("\x0c", "\\f").replace("\x08", "\\b")
    if isinstance(x, list): return [unescape_fix(v) for v in x]
    if isinstance(x, dict): return {k: unescape_fix(v) for k, v in x.items()}
    return x

def parse_json(t):
    t = re.sub(r"^```(?:json)?\s*|\s*```$", "", (t or "").strip())
    t = re.sub(r"<think>[\s\S]*?</think>", "", t).strip()
    for s in (t, (re.search(r"\{[\s\S]*\}", t) or [None])[0] if re.search(r"\{[\s\S]*\}", t) else None):
        if not s: continue
        try: return unescape_fix(json.loads(s))
        except ValueError: pass
    return None

# --------------------------------------------------------------------------------------------- files
def jl_read(p):
    out = {}
    if os.path.exists(p):
        for line in open(p, encoding="utf-8"):
            try: r = json.loads(line); out[r["id"]] = r
            except (ValueError, KeyError): pass   # a line cut by a crash is skipped
    return out

def jl_append(p, row):
    with LOCK, open(p, "a", encoding="utf-8") as f:
        f.write(json.dumps(row, ensure_ascii=False) + "\n")

def pmap(fn, items, workers, label):
    if not items: print("%s: nothing to do" % label); return
    done, t0 = 0, time.time()
    with cf.ThreadPoolExecutor(max_workers=workers) as ex:
        for f in cf.as_completed([ex.submit(fn, it) for it in items]):
            try: f.result()
            except Exception as e: print("  %s: %s: %s" % (label, type(e).__name__, e))
            done += 1
            if done % 10 == 0 or done == len(items):
                print("  %s %d/%d  (calls %d%s, out tokens %d, errors %d, %ds)" % (label, done, len(items), STATS["calls"],
                      ", judge calls %d" % STATS["judge"] if STATS.get("judge") else "", STATS["out"], STATS["errors"], time.time() - t0), flush=True)

# --------------------------------------------------------------------------------------------- stage: draft
D_SCHEMA = {"type": "object", "additionalProperties": False,
            "required": ["question", "also_asked", "answer", "how_we_know", "sources", "doubts"],
            "properties": {"question": {"type": "string"}, "also_asked": {"type": "array", "items": {"type": "string"}},
                           "answer": {"type": "string"}, "how_we_know": {"type": "string"},
                           "sources": {"type": "array", "items": {"type": "string"}}, "doubts": {"type": "array", "items": {"type": "string"}}}}

D_SYSTEM = """You add a short header to one card of the Meridian knowledge library (Android, Termux, local AI, phones, PCs).
The card below is the only truth you have. You cannot browse and you must not use anything you know from elsewhere.

Write, in English:
- question: the one question this card answers, as a real user would type it, naming the device, tool or error.
- also_asked: up to 3 other ways people ask the same thing (different words, a pasted error line, a short form).
- answer: 1 to 3 sentences that answer the question directly and specifically from the card: what is wrong and what fixes
  it, naming the key command or setting. Not "see the steps", not "it depends": the actual answer.
- how_we_know: how this answer was reached, only from what the card records: Tested, Proof, Fixed by, Used, Source check,
  As of, measured numbers, the sources it names. If the card records none of that, write exactly: Not recorded in the card.
- sources: every URL and named document the card cites, copied exactly. None: an empty list.
- doubts: anything in the card that looks wrong, outdated, contradictory or cut off. Write it here, never "fix" it in
  the answer. Empty list when nothing.

Rules: every command, flag, path, package, version, number and URL you write must appear in the card exactly. Add no
step, flag, package, number or source the card does not have. Commands go in backticks."""

RECORD = re.compile(r"^(- \*\*|## )(Tested|Proof|Fixed by|Used|Source check|Measured|Measured command|Sources?)\b", re.M)

def method_how(c, d):
    """v2: a recipe that records no test, proof, use or source gets "Not recorded in the card." from code, not from the model
    (the model invented one for 69 recipes in the first run)"""
    if d and c["kind"] == "method" and not RECORD.search(c["body"]): d["how_we_know"] = NOT_RECORDED
    return d

def stage_draft(cfg, a, out, cards):
    path = os.path.join(out, "drafts.jsonl"); have = jl_read(path)
    todo = [c for c in cards if not (c["id"] in have and have[c["id"]].get("sha") == c["sha"])]
    def one(c):
        kind = "a method recipe" if c["kind"] == "method" else "a fix or reference card (" + c["status"] + ")"
        d = method_how(c, ask(cfg, D_SYSTEM, "The card (%s, id %s):\n\n%s" % (kind, c["id"], c["body"]), D_SCHEMA, a.tokens, 0.3))
        if d: jl_append(path, dict(id=c["id"], sha=c["sha"], **{k: d.get(k) for k in D_SCHEMA["required"]}))
    print("draft: %d cards" % len(todo)); pmap(one, todo, a.workers, "draft")

# --------------------------------------------------------------------------------------------- the block, as it goes into the card
def clean_line(s):
    return re.sub(r"\s+", " ", str(s or "")).strip()

def block(c, d):
    q, ans = clean_line(d.get("question")), clean_line(d.get("answer"))
    also = [clean_line(x) for x in (d.get("also_asked") or []) if clean_line(x)][:3]
    how = clean_line(d.get("how_we_know")) or NOT_RECORDED
    src = [clean_line(x) for x in (d.get("sources") or []) if clean_line(x)]
    has_src = re.search(r"^- \*\*Sources?:\*\*" if c["kind"] == "fix" else r"^## Sources?\b", c["body"], re.M)
    if c["kind"] == "fix":
        lines = ["- **Question:** " + q] + (["- **Also asked as:** " + "; ".join(also)] if also else []) + \
                ["- **Answer:** " + ans, "- **How we know:** " + how] + ([] if has_src else ["- **Sources:** " + ("; ".join(src) or "UNFILLED")])
        head, _, rest = c["body"].partition("\n")
        return head + "\n" + "\n".join(lines) + ("\n" + rest if rest else "")
    parts = ["## Question", q] + (["", "## Also asked as"] + ["- " + x for x in also] if also else []) + \
            ["", "## Answer", ans, "", "## How we know", how] + ([] if has_src else ["", "## Sources"] + (["- " + x for x in src] or ["UNFILLED"]))
    return c["body"].rstrip() + "\n\n" + "\n".join(parts)

# --------------------------------------------------------------------------------------------- stage: check (code)
TOKENS = [r"`([^`\n]+)`",                                   # code
          r"(https?://[^\s<>\"')\];,`]+)",                  # URLs (v2: a closing backtick is not part of it)
          r"(?<![\w-])(--?[A-Za-z][\w-]*)",                 # flags
          r"(?<![\w.:/])((?:~|/)[\w.@+-]+(?:/[\w.@+-]+)+)", # paths (v2: not the rest of a URL)
          r"\b(\d+(?:\.\d+)+[a-z]?)\b",                     # versions
          r"\b(\d{2,})\b"]                                  # numbers of two digits and more
def norm(s): return re.sub(r"\s+", " ", s.replace("\\", "")).strip().rstrip(".,;:").lower()   # v2: backslashes are JSON quoting, not content

def tokens(text):
    out = set()
    for rx in TOKENS:
        for m in re.finditer(rx, text or ""):
            t = norm(m.group(1))
            if len(t) > 1: out.add(t)
    return out

def checks(c, d):
    bad = []
    if not d: return ["no draft"]
    q, ans, how = clean_line(d.get("question")), clean_line(d.get("answer")), clean_line(d.get("how_we_know"))
    if not q.endswith("?") or len(q) < 15: bad.append("question is not a real question")
    if len(ans) < 40: bad.append("answer too short to answer anything")
    if re.search(r"(?i)\bno card\b|not covered|cannot answer|see the steps|refer to the card|it depends", ans): bad.append("answer avoids the question")
    if not how: bad.append("how we know is empty")
    body = norm(c["body"])
    written = " ".join([q, " ".join(d.get("also_asked") or []), ans, how, " ".join(d.get("sources") or [])])
    added = sorted(t for t in tokens(written) if t not in body)
    if added: bad.append("not in the card: " + ", ".join(added[:8]))
    urls = set(norm(u) for u in re.findall(r"https?://[^\s<>\"')\];,]+", c["body"]) if not re.match(r"https?://(127\.|localhost|0\.0\.0\.0)", u))   # a local server in a step is not a source
    has_src = re.search(r"^- \*\*Sources?:\*\*|^## Sources?\b", c["body"], re.M)
    if not has_src:
        given = norm(" ".join(d.get("sources") or []))
        lost = sorted(u for u in urls if u not in given)
        if lost: bad.append("sources left out: " + ", ".join(lost[:4]))
    if re.search(r"[　-鿿가-힯Ѐ-ӿ]", written): bad.append("not English (CJK or Cyrillic)")
    if re.search(r"[čćšđžČĆŠĐŽ]", written) and not re.search(r"[čćšđžČĆŠĐŽ]", c["body"]): bad.append("not English (Croatian letters)")
    if compact_len(c["kind"], block(c, d)) > room(c): bad.append("over %d characters for a model" % room(c))
    return bad

def room(c):
    """v2: CARD_CHARS, or the old card's own size when it was already longer (it can't shrink by adding a header)"""
    return max(CARD_CHARS, compact_len(c["kind"], c["body"]) + 600)

def stage_check(a, out, cards):
    drafts = jl_read(os.path.join(out, "drafts.jsonl")); path = os.path.join(out, "checked.jsonl"); have = jl_read(path)
    n = 0
    for c in cards:
        d = drafts.get(c["id"])
        if not d or d.get("sha") != c["sha"] or (c["id"] in have and have[c["id"]].get("sha") == c["sha"]): continue
        jl_append(path, {"id": c["id"], "sha": c["sha"], "fixed": checks(c, d)}); n += 1
    print("check: %d checked" % n)

# --------------------------------------------------------------------------------------------- stage: review (model)
R_SCHEMA = {"type": "object", "additionalProperties": False,
            "required": ["answer_right", "answer_specific", "question_fits", "how_supported", "invented", "score", "reason"],
            "properties": {"answer_right": {"type": "boolean"}, "answer_specific": {"type": "boolean"}, "question_fits": {"type": "boolean"},
                           "how_supported": {"type": "boolean"}, "invented": {"type": "array", "items": {"type": "string"}},
                           "score": {"type": "integer", "minimum": 1, "maximum": 5}, "reason": {"type": "string"}}}

R_SYSTEM = """You review a header written for one card of a knowledge library. You get the whole card and the header.
Judge the header against the card only.

- answer_right: everything the answer says follows from the card.
- answer_specific: the answer actually solves the question: it names what is wrong and the fix (the key command or setting).
  A vague answer ("check your settings", "see the steps", "it depends", "no card") is NOT specific.
- question_fits: a real user with this problem would ask this question, and this card answers it.
- how_supported: how_we_know only states what the card records (tests, proof, who fixed it, sources), or says it is not
  recorded.
- invented: every command, flag, number, version, path, claim or source in the header that the card does not contain.
  Empty list when nothing.
- score: 5 = right, specific, nothing invented, a user could act on the answer alone. 4 = the same with a small wording
  problem. 3 = right but vague or missing the key step. 2 = something left out or changed. 1 = something invented or wrong.
A shorter or vaguer header is worse, not safer. Do not reward an answer that avoids the question."""

def stage_review(cfg, a, out, cards):
    drafts = jl_read(os.path.join(out, "drafts.jsonl")); checked = jl_read(os.path.join(out, "checked.jsonl"))
    path = os.path.join(out, "reviewed.jsonl"); have = jl_read(path)
    todo = [c for c in cards if c["id"] in checked and checked[c["id"]].get("sha") == c["sha"] and not checked[c["id"]]["fixed"]
            and not (c["id"] in have and have[c["id"]].get("sha") == c["sha"])]
    def one(c):
        d = drafts[c["id"]]
        head = "\n".join(["Question: " + clean_line(d["question"]), "Also asked as: " + "; ".join(d.get("also_asked") or []),
                          "Answer: " + clean_line(d["answer"]), "How we know: " + clean_line(d["how_we_know"]),
                          "Sources: " + ("; ".join(d.get("sources") or []) or "(none)")])
        r = ask(cfg, R_SYSTEM, "THE CARD (id %s):\n\n%s\n\nTHE HEADER:\n%s" % (c["id"], c["body"], head), R_SCHEMA, 700, 0.0)
        if r: jl_append(path, dict(id=c["id"], sha=c["sha"], **{k: r.get(k) for k in R_SCHEMA["required"]}))
    print("review: %d cards" % len(todo)); pmap(one, todo, a.workers, "review")

# --------------------------------------------------------------------------------------------- stage: report
def verdict(c, checked, reviewed):
    k, r = checked.get(c["id"]), reviewed.get(c["id"])
    if not k or k.get("sha") != c["sha"]: return None, ["not drafted yet"]
    if k["fixed"]: return False, k["fixed"]
    if not r or r.get("sha") != c["sha"]: return None, ["not reviewed yet"]
    why = []
    if r.get("invented"): why.append("reviewer: not in the card: " + "; ".join(r["invented"][:5]))
    if not r.get("answer_right"): why.append("reviewer: the answer does not follow from the card")
    if not r.get("answer_specific"): why.append("reviewer: the answer is vague")
    if not r.get("question_fits"): why.append("reviewer: the question does not fit the card")
    if not r.get("how_supported"): why.append("reviewer: how we know claims more than the card records")
    if (r.get("score") or 0) < 4: why.append("reviewer score %s: %s" % (r.get("score"), clean_line(r.get("reason"))[:200]))
    return (not why), why

def stage_report(a, out, cards):
    drafts, checked, reviewed = (jl_read(os.path.join(out, f)) for f in ("drafts.jsonl", "checked.jsonl", "reviewed.jsonl"))
    for sub in ("ok", "owner"):
        shutil.rmtree(os.path.join(out, sub), ignore_errors=True); os.makedirs(os.path.join(out, sub))
    ok, owner, waiting, why_count, doubts = [], [], 0, {}, []
    for c in cards:
        good, why = verdict(c, checked, reviewed)
        d = drafts.get(c["id"])
        if d and d.get("sha") == c["sha"] and d.get("doubts"): doubts.append((c["id"], d["doubts"]))
        if good is None: waiting += 1; continue
        text = block(c, d)
        if good:
            ok.append(c["id"]); open(os.path.join(out, "ok", c["id"] + ".md"), "w", encoding="utf-8").write(text + "\n")
        else:
            owner.append(c["id"])
            for w in why: k = re.sub(r":.*", "", w); why_count[k] = why_count.get(k, 0) + 1
            open(os.path.join(out, "owner", c["id"] + ".md"), "w", encoding="utf-8").write(
                "<!-- why it is here: " + " | ".join(why).replace("--", "-") + " -->\n" + text + "\n")
    L = ["# Card review report", "", "Cards: %d. Passed both checks (ok/): %d. For the owner (owner/): %d. Not done yet: %d." % (len(cards), len(ok), len(owner), waiting), "",
         "ok/ cards can be accepted as they are: python3 tools/card_review.py accept", "owner/ cards start with the reasons in a comment; edit one and copy it to knowledge/pack/reviewed/ to keep it.", "",
         "## Why cards went to the owner"] + ["- %s: %d" % kv for kv in sorted(why_count.items(), key=lambda kv: -kv[1])] + \
        ["", "## Doubts the model found in the cards themselves (%d cards)" % len(doubts),
         "These are proposals about the card's own text: nothing is changed by them. Check each before editing a card."] + \
        ["- %s: %s" % (i, " / ".join(clean_line(x) for x in ds)) for i, ds in doubts] + \
        ["", "The reviewer is the same model that wrote the headers, so its score is a filter, not proof; the code checks and your",
         "reading are the real test. The header never changes the card's own text."]
    open(os.path.join(out, "report.md"), "w", encoding="utf-8").write("\n".join(L) + "\n")
    print("\n".join(L[:3]) + "\nreport: " + os.path.join(out, "report.md"))

# --------------------------------------------------------------------------------------------- stage: accept
def stage_accept(a, out, cards):
    ids = [i.strip() for i in a.ids.split(",") if i.strip()] if a.ids else [f[:-3] for f in sorted(os.listdir(os.path.join(out, "ok"))) if f.endswith(".md")]
    known = {c["id"] for c in cards}
    dst = os.path.join(PACK, "reviewed"); os.makedirs(dst, exist_ok=True)
    n = 0
    for i in ids:
        src = next((p for p in (os.path.join(out, "ok", i + ".md"), os.path.join(out, "owner", i + ".md")) if os.path.exists(p)), None)
        if i not in known or not src: print("  skipped %s (no such card or no header for it)" % i); continue
        text = re.sub(r"^<!-- why it is here:.*?-->\n", "", open(src, encoding="utf-8").read(), flags=re.S)
        open(os.path.join(dst, i + ".md"), "w", encoding="utf-8").write(text); n += 1
    print("accepted %d into knowledge/pack/reviewed/" % n)
    r = subprocess.run([sys.executable, os.path.join(PACK, "build_knowledge.py")], capture_output=True, text=True)
    print((r.stdout or r.stderr).strip()[-600:])
    print("Next: python3 tools/pins.py pin chat meridian-knowledge.js (and parallel, nullcloud), then git diff, then commit.")

# --------------------------------------------------------------------------------------------- plan / stats / main
def stage_plan(a, cards):
    by = {}
    for c in cards: by[c["kind"] + "/" + c["status"]] = by.get(c["kind"] + "/" + c["status"], 0) + 1
    n = len(cards); chars = sum(len(c["body"]) for c in cards)
    print("Cards: %d %s" % (n, by))
    print("Calls: %d drafts + up to %d reviews = %d." % (n, n, 2 * n))
    print("Rough tokens: input %.1fM, output %.1fM." % ((2 * chars / 3.5 + n * 1200) / 1e6, n * (a.tokens * 0.4 + 250) / 1e6))
    print("Nothing in the repository changes until: python3 tools/card_review.py accept")

def stage_stats(out):
    for f in ("drafts", "checked", "reviewed"): print("  %s: %d" % (f, len(jl_read(os.path.join(out, f + ".jsonl")))))

def main():
    ap = argparse.ArgumentParser(description="Question, answer, how we know and sources for every Meridian card")
    ap.add_argument("stage", choices=["plan", "draft", "check", "review", "report", "all", "accept", "stats"])
    ap.add_argument("--out", default="~/meridian-train/cards")
    ap.add_argument("--only", default="", help="comma list of card ids, or a prefix ending in * (e.g. a*)")
    ap.add_argument("--limit", type=int, default=0, help="only the first N cards (a trial)")
    ap.add_argument("--ids", default="", help="accept: these ids (from ok/ or owner/) instead of every ok/ card")
    ap.add_argument("--workers", type=int, default=6)
    ap.add_argument("--tokens", type=int, default=1200, help="max tokens for one draft")
    ap.add_argument("--base-url", default=os.environ.get("MINICPM_BASE_URL", "https://api.modelbest.cn/v1"))
    ap.add_argument("--model", default=os.environ.get("MINICPM_MODEL", "MiniCPM5-15B-A2.5B"))
    ap.add_argument("--key-file", default=os.environ.get("MINICPM_KEY_FILE", "~/.minicpm_key"))
    a = ap.parse_args()
    out = os.path.expanduser(a.out); os.makedirs(out, exist_ok=True)
    cards = load_cards()
    if a.only:
        want = [x.strip() for x in a.only.split(",") if x.strip()]
        cards = [c for c in cards if any(c["id"] == w or (w.endswith("*") and c["id"].startswith(w[:-1])) for w in want)]
    if a.limit: cards = cards[:a.limit]
    cfg = Cfg(a); t0 = time.time()
    if a.stage in ("draft", "review", "all") and not cfg.key and "modelbest" in cfg.base: sys.exit("no API key in " + a.key_file)
    if a.stage == "plan": return stage_plan(a, cards)
    if a.stage == "stats": return stage_stats(out)
    if a.stage == "accept": return stage_accept(a, out, cards)
    if a.stage in ("draft", "all"): stage_draft(cfg, a, out, cards)
    if a.stage in ("check", "all"): stage_check(a, out, cards)
    if a.stage in ("review", "all"): stage_review(cfg, a, out, cards)
    if a.stage in ("report", "all"): stage_report(a, out, cards)
    print("done in %.1f min · calls %d · tokens in %d out %d · errors %d" % ((time.time() - t0) / 60, STATS["calls"], STATS["in"], STATS["out"], STATS["errors"]))

if __name__ == "__main__":
    main()
