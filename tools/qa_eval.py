#!/usr/bin/env python3
"""tools/qa_eval.py: test an API model on verified Q&A items (qa_spec_v1.md) and grade the answers.

Each item is asked twice:
  bare  the question alone: what the model knows by itself;
  card  the item's card first, then the question: what it does with the card, the way the apps give one.
Grading follows qa_spec_v1.md section 4:
  exact   the answer contains the first key fact (case and spaces ignored);
  number  the first number in the answer is within number.tolerance of number.value (no unit conversion);
  list / text  a judge call checks every key fact (in meaning) and every wrong answer; the code checks the wording
               first, so the judge is asked only about facts the code could not find.
The judge is the same API model unless --judge-model names another one, and a model grading its own answers is
lenient, so the report counts how many passes needed the judge.

Run in Termux from the repository (python3, the key in ~/.minicpm_key):
  python3 tools/qa_eval.py ~/storage/downloads/qa_5.6_01.jsonl
  python3 tools/qa_eval.py qa_5.6_01.jsonl qa_5.6_02.jsonl --workers 4
  python3 tools/qa_eval.py --workers 6     every verified item (knowledge/qa/verified/*.jsonl), then one summary over all:
                                           all.<model>.md (total, per branch, per kind) and all.<model>.card_misses.jsonl
Writes knowledge/qa/results/<file>.<model>.jsonl (one row per item and mode, resumable) and <file>.<model>.md (the report).

The phone's LoRA adapters (llama-server with <base>.<slot>.lora.gguf loaded, --lora-init-without-apply):
  python3 tools/qa_eval.py knowledge/qa/train/holdout_v3.jsonl --base-url http://127.0.0.1:8099/v1 --model Qwen3.5-4B \
      --modes bare,adapter,card,adapter+card --workers 1
  adapter       the question with the item's slot adapter at scale 1 (slot: tools/qa_to_train.py slot_of, the same rule
                that put the item's training rows in that slot); every other adapter at 0
  adapter+card  the card and the question, with the adapter
  With adapters on the server, bare and card name every adapter at 0, so they measure the plain base (llama-server runs
  every loaded adapter for a request that names none). Items whose slot has no adapter are left out of adapter modes.
  The report adds a table per slot: base vs adapter, card vs adapter+card.
"""
import argparse, glob, json, os, re, sys, threading, time, random, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import card_review as cr   # noqa: E402  (Cfg, the key file, parse_json, jl_read, jl_append, pmap)
from qa_to_train import slot_of   # noqa: E402  (the slot an item's training rows went to)

LOCK = threading.Lock()
STATS = cr.STATS   # one set of counters: card_review's progress line (pmap) shows these calls and tokens
for _k in ("calls", "in", "out", "errors"): STATS.setdefault(_k, 0)

BARE = ("Answer the question correctly and completely, briefly: every step and fact it needs, in a few sentences. Give the "
        "exact command, number or name when the question asks for one. If you do not know, say so; do not guess.")
CARD = ("Answer the question correctly and completely, briefly, using the card below: every step and fact the question "
        "needs, in a few sentences. Give the exact command, number or name when the question asks for one. If the card does "
        "not answer it, say so.")
J_SYSTEM = """You grade one answer against an answer key. Judge meaning, not wording.
For each key fact, in order: stated is true when the answer states the same thing, even in different words, shorter or
as part of a longer sentence ("both logs and blocks violations" states "logs and enforces denials"). It is false when the
answer leaves it out, only hints at it, contradicts it, says something else, or says it does not know.
quote: when stated is true, copy the exact words of the answer that state it (one short span, copied letter for letter);
when stated is false, an empty string. Never quote the key fact itself, only the answer.
For each wrong answer, true only when the answer itself claims it is right. Naming it in order to reject it is not
claiming it ("it does not give real root" does not claim "gives real root")."""
J_SCHEMA = {"type": "object", "additionalProperties": False, "required": ["facts", "wrong"],
            "properties": {"facts": {"type": "array", "items": {"type": "object", "additionalProperties": False, "required": ["stated", "quote"],
                                                               "properties": {"stated": {"type": "boolean"}, "quote": {"type": "string"}}}},
                           "wrong": {"type": "array", "items": {"type": "boolean"}}}}

def backed(fact, quote, ans):
    """the judge's yes counts only when the code can confirm its evidence: the quote is really in the answer, and it shares
    a content word or a number with the fact (a synonym next to a shared word passes: "low blood sugar (hypoglycemia)";
    a quote about something else does not: "the server blocks Termux" for "curl does not follow the redirect")"""
    qn = norm(quote)
    if len(qn) < 3 or qn not in norm(ans): return False
    return bool(set(words(fact)) & set(words(quote)))

def chat(cfg, system, user, max_tokens, lora=None):
    """a plain-text answer (no JSON) at temperature 0, thinking off; lora: llama-server's per-request adapter scales"""
    body = {"model": cfg.model, "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}],
            "max_tokens": max_tokens, "temperature": 0, "chat_template_kwargs": {"enable_thinking": False}}
    if lora is not None: body["lora"] = lora
    h = {"Content-Type": "application/json"}
    if cfg.key: h["Authorization"] = "Bearer " + cfg.key
    for attempt in range(4):
        try:
            req = urllib.request.Request(cfg.base + "/chat/completions", data=json.dumps(body).encode(), headers=h)
            t0 = time.time()
            with urllib.request.urlopen(req, timeout=300) as r:
                d = json.loads(r.read().decode(errors="replace"))
            u = d.get("usage") or {}
            with LOCK:
                STATS["calls"] += 1; STATS["in"] += u.get("prompt_tokens", 0) or 0; STATS["out"] += u.get("completion_tokens", 0) or 0
            txt = d["choices"][0]["message"].get("content") or ""
            return re.sub(r"<think>[\s\S]*?</think>", "", txt).strip(), round(time.time() - t0, 2)
        except Exception as e:
            with LOCK: STATS["errors"] += 1
            if attempt == 3:
                print("  API: %s: %s" % (type(e).__name__, str(e)[:160]), flush=True)
                return None, 0
            time.sleep(4 * (attempt + 1) + random.random() * 3)

# --------------------------------------------------------------------------------------------- grading
def norm(s): return re.sub(r"\s+", "", str(s or "").lower().replace("`", ""))
STOP = set("a an the of to in on for and or is are be by with as at it its this that from into your you can use run".split())
def stem(w):
    for suf in ("ations", "ation", "ings", "ing", "ies", "ied", "es", "ed", "s"):
        if len(w) > len(suf) + 3 and w.endswith(suf): return w[:-len(suf)]
    return w
def words(s): return [stem(w.strip(".:,")) for w in re.findall(r"[a-z0-9_./:+-]+", str(s or "").lower()) if w not in STOP and len(w) > 1]

FACT_SHARE = 0.6   # tuned on MiniCPM's answers to qa_5.6_01: right answers say a fact in their own words
def fact_in(fact, ans):
    """the code's check: the fact's exact text, or most of its content words (stemmed), are in the answer"""
    if norm(fact) and norm(fact) in norm(ans): return True
    fw, aw = set(words(fact)), set(words(ans))
    return bool(fw) and len(fw & aw) / len(fw) >= FACT_SHARE

DONT_KNOW = re.compile(r"\b(not sure|don'?t know|do not know|cannot answer|can'?t answer|no card|does not (say|answer)|doesn'?t (say|answer)"
                       r"|(don'?t|do not) have (a )?(reliable|verified|current)|(can'?t|cannot) (give|confirm|determine|verify)|won'?t guess"
                       r"|not able to (confirm|verify))\b", re.I)
NUM = re.compile(r"-?\d[\d,]*(?:\.\d+)?(?:[eE][-+]?\d+)?")
def first_number(ans):
    for m in NUM.finditer(ans or ""):
        try: return float(m.group(0).replace(",", ""))
        except ValueError: continue
    return None

def grade(it, ans, jcfg):
    """(passed, how, detail)"""
    if not ans: return False, "no answer", ""
    if DONT_KNOW.search(ans) and not any(fact_in(f, ans) for f in it.get("key_facts") or []):
        return False, "code", "said it does not know (every item has an answer)"
    t = it.get("answer_type")
    if t == "exact":
        key = (it.get("key_facts") or [""])[0]
        kw, aw = set(words(key)), set(words(ans))
        ok = norm(key) in norm(ans) or (bool(kw) and kw <= aw)
        return ok, "code", "" if ok else "missing exact: %s" % key
    if t == "number":
        n, v = first_number(ans), (it.get("number") or {})
        if n is None or v.get("value") is None: return False, "code", "no number in the answer"
        ok = abs(n - float(v["value"])) <= float(v.get("tolerance") or 0)
        return ok, "code", "" if ok else "got %s, want %s ± %s %s" % (n, v["value"], v.get("tolerance"), v.get("unit", ""))
    facts, wrong = it.get("key_facts") or [], it.get("wrong_answers") or []
    found = [fact_in(f, ans) for f in facts]
    if jcfg is None:   # code only (the default): wrong answers are not checked by words, a refutation repeats them
        miss = [f for f, h in zip(facts, found) if not h]
        return not miss, "code", "; ".join("missing: " + m for m in miss)
    if all(found) and not wrong: return True, "code", ""
    key = "Answer:\n%s\n\nKey facts:\n%s\n\nWrong answers:\n%s" % (
        ans, "\n".join("%d. %s" % (i + 1, f) for i, f in enumerate(facts)), "\n".join("%d. %s" % (i + 1, w) for i, w in enumerate(wrong)) or "(none)")
    j = judge(jcfg, key)
    if not j: return False, "judge failed", "the judge did not answer"
    jf, jw = list(j.get("facts") or []), list(j.get("wrong") or [])
    jf += [False] * (len(facts) - len(jf)); jw += [False] * (len(wrong) - len(jw))
    jf = [bool(x.get("stated")) and backed(f, str(x.get("quote") or ""), ans) if isinstance(x, dict) else False for f, x in zip(facts, jf)]
    have = [a or b for a, b in zip(found, jf)]
    miss = [f for f, h in zip(facts, have) if not h]
    said = [w for w, s in zip(wrong, jw) if s]
    ok = not miss and not said
    how = "code" if all(found) else ("judge only" if not any(found) else "judge")
    return ok, how, "; ".join(["missing: " + m for m in miss] + ["states wrong: " + s for s in said])

def judge(jcfg, key):
    """the judge thinks first (it grades better that way) unless --no-judge-think"""
    think = getattr(jcfg, "think", True)
    j = ask_json(jcfg, J_SYSTEM, key, J_SCHEMA, 6000 if think else 800, {"chat_template_kwargs": {"enable_thinking": think}}) if think else None
    if not j or not isinstance(j.get("facts"), list):   # thinking used up the answer, or the API gave no JSON with it
        with LOCK: STATS["judge_fallback"] = STATS.get("judge_fallback", 0) + 1
        j = ask_json(jcfg, J_SYSTEM, key, J_SCHEMA, 800, {"chat_template_kwargs": {"enable_thinking": False}})
    return j

def ask_json(cfg, system, user, schema, max_tokens, extra):
    body = {"model": cfg.model, "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}],
            "max_tokens": max_tokens, "temperature": 0, "chat_template_kwargs": {"enable_thinking": False},
            "response_format": {"type": "json_schema", "json_schema": {"name": "out", "strict": True, "schema": schema}}}
    body.update(extra)
    h = {"Content-Type": "application/json"}
    if cfg.key: h["Authorization"] = "Bearer " + cfg.key
    for attempt in range(4):
        try:
            req = urllib.request.Request(cfg.base + "/chat/completions", data=json.dumps(body).encode(), headers=h)
            with urllib.request.urlopen(req, timeout=300) as r:
                d = json.loads(r.read().decode(errors="replace"))
            with LOCK: STATS["judge"] = STATS.get("judge", 0) + 1
            txt = re.sub(r"<think>[\s\S]*?</think>", "", d["choices"][0]["message"].get("content") or "")
            return cr.parse_json(txt)
        except Exception as e:
            if attempt == 3:
                print("  judge API: %s: %s" % (type(e).__name__, str(e)[:160]), flush=True)
                return None
            time.sleep(4 * (attempt + 1) + random.random() * 3)

# --------------------------------------------------------------------------------------------- adapters
def adapters(cfg):
    """{slot: id} of the adapters llama-server has loaded (GET /lora-adapters next to /v1); {} for an API without them"""
    root = re.sub(r"/v1/?$", "", cfg.base)
    try:
        with urllib.request.urlopen(root + "/lora-adapters", timeout=20) as r:
            l = json.loads(r.read().decode(errors="replace"))
    except Exception:
        return {}
    out = {}
    for a in l if isinstance(l, list) else []:
        m = re.search(r"\.([a-z][a-z-]*)\.lora\.gguf$", str(a.get("path", "")), re.I)
        if m and a.get("id") is not None: out[m.group(1).lower()] = a["id"]
    return out

def scales(ads, slot):
    """every loaded adapter named: the slot's at 1 (None: all at 0); None when the server has no adapters"""
    if not ads: return None
    return [{"id": i, "scale": 1 if s == slot else 0} for s, i in sorted(ads.items(), key=lambda x: x[1])]

def card_text(c):
    c = c or {}
    return "CARD: %s\n%s\nVerify: %s" % (c.get("title", ""), "\n".join("- " + s for s in c.get("steps") or []), c.get("verify", ""))

PACK = None
def pack():
    """{card id: card} of Meridian's knowledge pack, built in memory the way the apps get it (knowledge/pack/build_knowledge.py)"""
    global PACK
    with PACK_LOCK:
        return pack_build()
PACK_LOCK = threading.Lock()
def pack_build():
    global PACK
    if PACK is None:
        import contextlib, io
        sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "knowledge", "pack"))
        try:
            import build_knowledge as bk
            with contextlib.redirect_stdout(io.StringIO()): bk.main(True)
            PACK = {c["id"]: c for c in bk.cards}
        except Exception as e:   # not run from the repository: the items' own cards only
            print("  the knowledge pack could not be built (%s): items' own cards only" % e, flush=True)
            PACK = {}
    return PACK

def card_for(it):
    """the card as the apps give it to a model: the library card the item was written from (its whole text: answer, steps,
    verify, why, how we know, sources) with the item's verified answer, as the app adds it; an item with no library card has
    its own verified card (qa-<id>); outside the repository, its own card and its verified source quote"""
    P = pack(); lib, own = P.get(it.get("card_id") or ""), P.get("qa-" + str(it.get("id")))
    if own: return "CARD %s\n%s" % (own["id"], own["body"])
    if lib:   # the library card, and its verified answer for this question, as the app adds it (knowledge-engine.js qaFor)
        x = next((x for x in lib.get("qa") or [] if x.get("id") == it.get("id")), None)
        return "CARD %s\n%s" % (lib["id"], lib["body"]) + (("\nVerified answer (checked against its source):\nQ: %s\nA: %s" % (x["q"], x["a"])
                                                          + ("\nSource: " + x["src"] if x.get("src") else "")) if x else "")
    s = it.get("source") or {}
    src = ("\nSource (%s): \"%s\"" % (s.get("publisher") or s.get("title") or s.get("url") or "", s["quote"])) if s.get("quote") else ""
    return card_text(it.get("card")) + src

# --------------------------------------------------------------------------------------------- the judge, tested first
CALIB = "judge-calibration.json"
def calib_name(jcfg):   # a judge without thinking keeps its own test: one does not overwrite the other
    return CALIB if getattr(jcfg, "think", True) else CALIB.replace(".json", "-nothink.json")
JUDGE_V = 2   # 2: the judge quotes its evidence and the code checks it; a test of another version is done again
def calibrate(a, jcfg, items):
    """the judge is used only after it passes this: on verified answers the code's words missed (they must pass: 80%; its yes
    needs a quote the code confirms, so it errs on the strict side) and on known wrong answers and other items' answers
    (they must fail: at most 5% may pass, the line that keeps the scores honest). Writes <out>/judge-calibration.json; True when it passed."""
    rnd = random.Random(7)
    pos = [it for it in items if it.get("answer") and it.get("answer_type") in ("text", "list") and not grade(it, it["answer"], None)[0]]
    rnd.shuffle(pos); pos = pos[:a.calib]
    wrong = [(it, w) for it in items if it.get("answer_type") in ("text", "list") for w in (it.get("wrong_answers") or [])[:1]]
    rnd.shuffle(wrong); wrong = wrong[:a.calib]
    pool = [it for it in items if it.get("answer") and it.get("answer_type") in ("text", "list")]
    other = []
    for it in rnd.sample(pool, min(a.calib, len(pool))):
        o = rnd.choice(pool)
        if o.get("card_id") != it.get("card_id") or not it.get("card_id"):
            if o.get("id") != it.get("id"): other.append((it, o["answer"]))
    jobs = [("verified", it, it["answer"]) for it in pos] + [("wrong", it, w) for it, w in wrong] + [("other", it, ans) for it, ans in other]
    print("judge test: %d verified answers, %d wrong answers, %d other items' answers" % (len(pos), len(wrong), len(other)), flush=True)
    res = []
    def one(j):
        ok, how, why = grade(j[1], j[2], jcfg)
        with LOCK: res.append({"set": j[0], "id": j[1].get("id"), "passed": ok, "how": how, "why": why, "answer": j[2][:300]})
    cr.pmap(one, jobs, a.workers, "judge test")
    by = lambda k: [r for r in res if r["set"] == k]
    rate = lambda rs: (sum(r["passed"] for r in rs) / float(len(rs))) if rs else 0.0
    out = {"judge": jcfg.model, "think": getattr(jcfg, "think", True), "v": JUDGE_V, "at": time.strftime("%Y-%m-%d %H:%M"),
           "verified_pass": rate(by("verified")), "wrong_pass": rate(by("wrong")), "other_pass": rate(by("other")),
           "n": {k: len(by(k)) for k in ("verified", "wrong", "other")}, "need": {"verified_pass": a.calib_pass, "false_pass": a.calib_false},
           "failures": [r for r in res if (r["set"] == "verified") != r["passed"]][:80]}
    out["ok"] = out["verified_pass"] >= a.calib_pass and out["wrong_pass"] <= a.calib_false and out["other_pass"] <= a.calib_false
    os.makedirs(a.out, exist_ok=True)
    json.dump(out, open(os.path.join(a.out, calib_name(jcfg)), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("judge test: verified answers passed %.0f%% (need %.0f%%), wrong answers passed %.0f%%, other answers passed %.0f%% (need at most %.0f%%): %s" % (
        100 * out["verified_pass"], 100 * a.calib_pass, 100 * out["wrong_pass"], 100 * out["other_pass"], 100 * a.calib_false,
        "the judge is used" if out["ok"] else "NOT trusted, grading stays code only"), flush=True)
    return out

# --------------------------------------------------------------------------------------------- run and report
def load(path):
    items = []
    for n, line in enumerate(open(path, encoding="utf-8"), 1):
        line = line.strip()
        if not line: continue
        try: items.append(json.loads(line))
        except ValueError: print("  %s line %d is not JSON, skipped" % (os.path.basename(path), n))
    return items

def run(a, path, cfg, jcfg):
    items = load(path)
    stem = os.path.basename(path).rsplit(".", 1)[0]
    tag = re.sub(r"[^A-Za-z0-9._-]", "_", cfg.model)
    os.makedirs(a.out, exist_ok=True)
    rows_p = os.path.join(a.out, "%s.%s.jsonl" % (stem, tag))
    have = {}
    if os.path.exists(rows_p):
        for line in open(rows_p, encoding="utf-8"):
            try:
                r = json.loads(line)
                if r.get("answer"): have[(r["id"], r["mode"])] = r   # no answer (the API failed): asked again
            except (ValueError, KeyError): pass
    if a.regrade and have:
        byid = {it.get("id"): it for it in items}
        old = [r for r in have.values() if r["id"] in byid]
        print("%s: grading %d stored answers again" % (stem, len(old)), flush=True)
        gtag = "%s|%s|v%d" % (jcfg.model, getattr(jcfg, "think", True), JUDGE_V) if jcfg else "code"
        todo_g = [r for r in old if r.get("graded") != gtag]   # graded by this judge already (a stopped run goes on where it was)
        if len(todo_g) < len(old): print("%s: %d already graded by this judge, kept" % (stem, len(old) - len(todo_g)), flush=True)
        def again(r):
            ok, how, why = grade(byid[r["id"]], r.get("answer"), jcfg)
            r.update(passed=ok, how=how, why=why)
            if how != "judge failed": r["graded"] = gtag   # a judge that gave no answer is asked again next time
        cr.pmap(again, todo_g, a.workers, stem + " regrade")
        with open(rows_p, "w", encoding="utf-8") as f:
            for r in old: f.write(json.dumps(r, ensure_ascii=False) + "\n")
    ads = adapters(cfg)
    if any(m.startswith("adapter") for m in a.modes):
        if not ads: sys.exit("%s has no LoRA adapters loaded (GET /lora-adapters): start llama-server with --lora" % cfg.base)
        print("adapters on the server: " + ", ".join("%s=%s" % (s, i) for s, i in sorted(ads.items(), key=lambda x: x[1])), flush=True)
    def wanted(it, m):   # adapter modes only for items whose slot has an adapter
        return not m.startswith("adapter") or slot_of(it) in ads
    todo = [] if a.regrade else [(it, m) for it in items for m in a.modes if (it.get("id"), m) not in have and wanted(it, m)]   # --regrade asks nothing new
    print("%s: %d items, %d answers to get (%d already done)" % (stem, len(items), len(todo), len(have)), flush=True)

    def one(job):
        it, mode = job
        q, slot, carded = it.get("question", ""), slot_of(it), mode in ("card", "adapter+card")
        user = card_for(it) + "\n\nQuestion: " + q if carded else q
        ans, secs = chat(cfg, CARD if carded else BARE, user, a.tokens, scales(ads, slot if mode.startswith("adapter") else None))
        ok, how, why = grade(it, ans, jcfg)
        row = {"id": it.get("id"), "mode": mode, "kind": it.get("kind"), "answer_type": it.get("answer_type"), "slot": slot,
               "passed": ok, "how": how, "why": why, "secs": secs, "answer": ans}
        with LOCK:
            cr.jl_append(rows_p, row); have[(row["id"], mode)] = row
    if any(m in ("card", "adapter+card") for m in a.modes): pack()   # built once, before the workers start
    cr.pmap(one, todo, a.workers, stem)

    # the report
    rows = [have[(it.get("id"), m)] for it in items for m in a.modes if (it.get("id"), m) in have]
    L = ["# %s on %s" % (cfg.model, stem), "",
         "%d items, asked %s. Graded by %s. %s" % (len(items), " and ".join(a.modes), ("code and the judge " + jcfg.model) if jcfg else "code (key facts by words)",
                                                 time.strftime("%Y-%m-%d %H:%M")), ""]
    for m in a.modes:
        rs = [r for r in rows if r["mode"] == m]
        if not rs: continue
        p = sum(r["passed"] for r in rs)
        L.append("## %s: %d/%d passed (%.0f%%)" % (m, p, len(rs), 100.0 * p / len(rs)))
        kinds = sorted(set(r["kind"] for r in rs))
        L.append("By kind: " + ", ".join("%s %d/%d" % (k, sum(r["passed"] for r in rs if r["kind"] == k), sum(1 for r in rs if r["kind"] == k)) for k in kinds))
        jf = sum(1 for r in rs if r["how"] == "judge failed")
        if jf: L.append("The judge gave no answer %d times (those count as failed; run --regrade)" % jf)
        jp = sum(1 for r in rs if r["passed"] and r["how"].startswith("judge"))
        if jp: L.append("Passes that needed the judge: %d (a model grading itself is lenient; read those answers)" % jp)
        jo = [r for r in rs if r["passed"] and r["how"] == "judge only"]
        sec = [r["secs"] for r in rs if r["secs"]]
        if sec: L.append("Seconds per answer: median %.1f" % sorted(sec)[len(sec) // 2])
        L.append("")
        for r in jo:
            L.append("- judge only, check by hand: **%s**: %s" % (r["id"], re.sub(r"\s+", " ", r["answer"] or "")[:200]))
        for r in rs:
            if not r["passed"]:
                L.append("- **%s** (%s, %s): %s" % (r["id"], r["kind"], r["answer_type"], r["why"]))
                L.append("  - answer: " + re.sub(r"\s+", " ", r["answer"] or "")[:300])
        L.append("")
    if any(m.startswith("adapter") for m in a.modes):
        # per slot, on the same items: what the adapter adds to the base, and to the base with its card
        L += ["## Adapters, per slot (the same items in each pair)", ""]
        pairs = [(x, y) for x, y in (("bare", "adapter"), ("card", "adapter+card")) if x in a.modes and y in a.modes]
        for sl in sorted(set(r.get("slot") or slot_of({}) for r in rows if r["mode"].startswith("adapter"))):
            parts = []
            for x, y in pairs:
                ids = [it.get("id") for it in items if slot_of(it) == sl and (it.get("id"), x) in have and (it.get("id"), y) in have]
                if not ids: continue
                px = sum(have[(i, x)]["passed"] for i in ids); py = sum(have[(i, y)]["passed"] for i in ids)
                parts.append("%s %d/%d -> %s %d/%d (%+d)" % (x, px, len(ids), y, py, len(ids), py - px))
            if parts: L.append("- **%s**: %s" % (sl, " · ".join(parts)))
        L.append("")
    rep = os.path.join(a.out, "%s.%s.md" % (stem, tag))
    open(rep, "w", encoding="utf-8").write("\n".join(L) + "\n")
    print("\n".join(l for l in L if l.startswith("## ") or l.startswith("By kind") or l.startswith("Passes") or l.startswith("The judge") or l.startswith("- **") and "->" in l))
    print("report: %s" % rep)
    return items, rows

def summary(a, cfg, done, secs):
    """one report over every file: bare vs card in total, per branch, per kind; and the items a card did not help,
    which is the list of cards to look at (knowledge/qa/results/all.<model>.md and all.<model>.card_misses.jsonl)"""
    tag = re.sub(r"[^A-Za-z0-9._-]", "_", cfg.model)
    items = {it.get("id"): it for its, _ in done for it in its}
    rows = [r for _, rs in done for r in rs]
    modes = [m for m in a.modes if any(r["mode"] == m for r in rows)]
    def score(rs, m):
        x = [r for r in rs if r["mode"] == m]
        return "%d/%d (%.0f%%)" % (sum(r["passed"] for r in x), len(x), 100.0 * sum(r["passed"] for r in x) / len(x)) if x else "-"
    def group(key):
        out = {}
        for r in rows: out.setdefault(key(r), []).append(r)
        return sorted(out.items())
    c = getattr(a, "calib_res", None)
    if c and c.get("ok"): graded = ("by code, then the judge %s for facts said in other words (judge test: %.0f%% of verified answers passed, "
                                    "%.0f%% of wrong and %.0f%% of other items' answers passed)%s" % (c["judge"], 100 * c["verified_pass"], 100 * c["wrong_pass"], 100 * c["other_pass"],
                                    ". The judge is strict, so these scores are a lower bound: a right answer can still fail, a wrong one did not pass"
                                    if c["verified_pass"] < 0.8 else ""))
    elif c: graded = "by code only: the judge failed its test (%s)" % CALIB
    else: graded = "by code only (key facts by words, no judge)"
    L = ["# %s on %d verified items (%d files)" % (cfg.model, len(items), len(done)), "",
         "Asked %s. Graded %s. Cards as the apps give them (the library card's whole text; items without one: their card and "
         "source quote). %s. %.0f min, %d answer calls, tokens in %d out %d, %d API errors." % (" and ".join(modes), graded, time.strftime("%Y-%m-%d %H:%M"),
         secs / 60, STATS["calls"], STATS["in"], STATS["out"], STATS["errors"]), "",
         "## Total", ""] + ["- %s: %s (by the judge: %d)" % (m, score(rows, m), sum(1 for r in rows if r["mode"] == m and r["passed"] and str(r.get("how", "")).startswith("judge"))) for m in modes]
    refused = [r for r in rows if r["mode"] == "bare" and "does not know" in (r.get("why") or "")]
    if refused: L.append("- bare answers that said \"I don't know\": %d (counted as failed)" % len(refused))
    L.append("- no answer from the API: %d (run the same command again to ask those)" % sum(1 for r in rows if r["how"] == "no answer"))
    for title, key in (("Per branch", lambda r: str(items.get(r["id"], {}).get("branch") or "?")), ("Per kind", lambda r: str(r.get("kind"))),
                       ("Per answer type", lambda r: str(r.get("answer_type")))):
        L += ["", "## " + title, ""]
        for k, rs in group(key):
            L.append("- **%s**: " % k + " · ".join("%s %s" % (m, score(rs, m)) for m in modes))
    miss = [r for r in rows if r["mode"] == "card" and not r["passed"]]
    mp = os.path.join(a.out, "all.%s.card_misses.jsonl" % tag)
    with open(mp, "w", encoding="utf-8") as f:
        for r in miss:
            it = items.get(r["id"], {})
            f.write(json.dumps({"id": r["id"], "card_id": it.get("card_id"), "branch": it.get("branch"), "question": it.get("question"),
                                "why": r.get("why"), "answer": r.get("answer"), "card": it.get("card")}, ensure_ascii=False) + "\n")
    L += ["", "## Cards that did not answer their question: %d" % len(miss), "",
          "Every one is in %s with the card, the answer and what was missing. A card miss is either a card that lacks the fact "
          "or an answer that left out a step; read the answer before fixing the card." % os.path.basename(mp)]
    rep = os.path.join(a.out, "all.%s.md" % tag)
    open(rep, "w", encoding="utf-8").write("\n".join(L) + "\n")
    print("\n".join(l for l in L if l.startswith("- ") and ":" in l and "**" not in l))
    print("summary: %s\ncard misses: %s" % (rep, mp))

def main():
    ap = argparse.ArgumentParser(description="Test an API model on qa_spec_v1.md items and grade it")
    ap.add_argument("files", nargs="*", help="qa_<branch>_<batch>.jsonl files (default: every file in knowledge/qa/verified)")
    ap.add_argument("--modes", default="bare,card", help="bare, card, adapter, adapter+card (default bare,card)")
    ap.add_argument("--workers", type=int, default=4)
    ap.add_argument("--tokens", type=int, default=700, help="answer length limit")
    ap.add_argument("--out", default=os.path.join("knowledge", "qa", "results"))
    ap.add_argument("--base-url", default=os.environ.get("MINICPM_BASE_URL", "https://api.modelbest.cn/v1"))
    ap.add_argument("--model", default=os.environ.get("MINICPM_MODEL", "MiniCPM5-15B-A2.5B"))
    ap.add_argument("--judge", action="store_true", help="also ask a judge model about facts the code did not find (off: a model grading itself is unreliable)")
    ap.add_argument("--judge-model", default=os.environ.get("QA_JUDGE_MODEL", ""), help="another model on the same API for the judge")
    ap.add_argument("--regrade", action="store_true", help="grade the stored answers again (no new answers)")
    ap.add_argument("--files-at-once", type=int, default=1, help="files graded at the same time, each with --workers threads")
    ap.add_argument("--no-judge-think", action="store_true", help="the judge answers without thinking first")
    ap.add_argument("--calib", type=int, default=150, help="judge test size per set (verified, wrong, other answers)")
    ap.add_argument("--calib-pass", type=float, default=0.8, help="share of verified answers the judge must pass (its yes needs evidence the code confirms, so it errs low)")
    ap.add_argument("--calib-false", type=float, default=0.05, help="share of wrong or other answers it may pass at most")
    ap.add_argument("--key-file", default=os.environ.get("MINICPM_KEY_FILE", "~/.minicpm_key"))
    a = ap.parse_args()
    a.modes = [m for m in a.modes.split(",") if m in ("bare", "card", "adapter", "adapter+card")] or ["bare", "card"]
    cfg = cr.Cfg(a)
    if not cfg.key and "modelbest" in cfg.base: sys.exit("No key: put the API key in %s" % a.key_file)
    jcfg = None
    if a.judge or a.judge_model:
        jcfg = cr.Cfg(a)
        if a.judge_model: jcfg.model = a.judge_model
        jcfg.think = not a.no_judge_think
    files = a.files or sorted(glob.glob(os.path.join("knowledge", "qa", "verified", "*.jsonl")))
    if not files: sys.exit("No files: run from the repository, or name qa_*.jsonl files")
    t0 = time.time()
    a.calib_res = None
    if jcfg:   # the judge grades only after it passed its test on this item set (kept in <out>, done once per judge)
        cp = os.path.join(a.out, calib_name(jcfg))
        old = json.load(open(cp, encoding="utf-8")) if os.path.exists(cp) else None
        if old and old.get("judge") == jcfg.model and old.get("think") == jcfg.think and old.get("v") == JUDGE_V and old.get("n", {}).get("verified"):
            # the stored test's rates against today's bar (--calib-pass, --calib-false): a new bar needs no new test
            old["need"] = {"verified_pass": a.calib_pass, "false_pass": a.calib_false}
            old["ok"] = old["verified_pass"] >= a.calib_pass and old["wrong_pass"] <= a.calib_false and old["other_pass"] <= a.calib_false
            a.calib_res = old
            print("judge test from %s: verified answers passed %.0f%% (need %.0f%%), wrong %.0f%%, other %.0f%% (at most %.0f%%): %s" % (
                old.get("at"), 100 * old["verified_pass"], 100 * a.calib_pass, 100 * old["wrong_pass"], 100 * old["other_pass"],
                100 * a.calib_false, "the judge is used" if old["ok"] else "NOT trusted, grading stays code only"), flush=True)
        else:
            a.calib_res = calibrate(a, jcfg, [it for f in files for it in load(os.path.expanduser(f))])
        if not a.calib_res.get("ok"):
            if a.regrade: sys.exit("the judge did not pass its test: nothing graded again (the stored grades stay as they are)")
            jcfg = None
    if a.files_at_once > 1:   # several files at once: the API is busy while one file's last answers are still out
        import concurrent.futures as cf
        with cf.ThreadPoolExecutor(max_workers=a.files_at_once) as ex:
            done = list(ex.map(lambda f: run(a, os.path.expanduser(f), cfg, jcfg), files))
    else:
        done = [run(a, os.path.expanduser(f), cfg, jcfg) for f in files]
    if len(done) > 1: summary(a, cfg, done, time.time() - t0)
    print("done in %.1f min · answer calls %d · tokens in %d out %d · errors %d · judge calls %d (without thinking after an empty one: %d)" % (
        (time.time() - t0) / 60, STATS["calls"], STATS["in"], STATS["out"], STATS["errors"], STATS.get("judge", 0), STATS.get("judge_fallback", 0)))

if __name__ == "__main__":
    main()
